---
doc: bullmq
kind: rules
copy-to: docs/guidelines/libraries/bullmq.md
applies-to: apps/api
read-when: adding a background job, a scheduled task, or anything that calls the outside world after a request
---

# BullMQ (jobs & schedules)

Anything slow, retryable or outside the request's transaction runs as a **job**: emails, messages,
webhooks out, AI calls, imports, reports, cleanups. Requests enqueue and return. Jobs are **idempotent**
and **retry on failure**.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Library | `bullmq` + `@nestjs/bullmq` on the shared Redis |
| Queues | few, by kind of work: `mail`, `messaging`, `webhooks-out`, `ai`, `imports`, `maintenance`, + one per heavy feature if needed. Names in `infrastructure/queue/queue-names.ts` |
| Job names | `<slug>.<action>`: `bookings.send-confirmation` |
| Job data | IDs + small primitives only (`{ bookingId, orgId, requestId }`), typed with a Zod schema |
| Defaults | `attempts: 5`, `backoff: { type: 'exponential', delay: 5000 }`, `removeOnComplete: { age: 86400, count: 1000 }`, `removeOnFail: { age: 7 * 86400 }` |
| Where workers run | in the api process by default. `PROCESS_ROLE=api|worker|all` (default `all`) lets production run a separate worker container from the same image |
| Schedules | `queue.upsertJobScheduler(id, { pattern, tz }, template)` (survives restarts, runs once across instances). `@nestjs/schedule` only for in-memory, per-instance housekeeping |
| Dashboard | Bull Board (`@bull-board/nestjs`) at `/api/platform/queues`, platform admins only |

## 2. Where code lives

```
src/infrastructure/queue/
├── queue.module.ts          BullModule.forRootAsync (Redis connection, prefix QUEUE_PREFIX, default job options)
├── queue-names.ts           export const QUEUES = { mail: 'mail', … } as const
└── job-scheduler.service.ts registers repeatable schedules on boot (PROCESS_ROLE worker|all)
src/features/<slug>/jobs/
├── <slug>.jobs.ts           job names + data schemas for this feature
└── <name>.processor.ts      one processor per queue the feature consumes
```

## 3. Enqueue

```ts
// bookings.service.ts
constructor(@InjectQueue(QUEUES.mail) private readonly mailQueue: Queue) {}

const booking = await this.dataSource.transaction(async (em) => { … });    // commit first
await this.mailQueue.add(
  BOOKING_JOBS.sendConfirmation,
  { bookingId: booking.id, orgId: access.orgId, requestId: RequestContext.id() },
  { jobId: `booking-confirmation-${booking.id}` },                          // dedupe: same id → not added twice
);
```
- `RequestContext` (`common/request-context.ts`, AsyncLocalStorage set by the request-id middleware) carries the
  request ID into job data, so job logs link back to the request.
- Enqueue **after** the transaction commits. If enqueuing must be atomic with the write, store an outbox
  row in the transaction and have a job/cron publish it.
- Use a deterministic `jobId` when a duplicate would be harmful (one confirmation per booking).
  Don't use `:` in custom job IDs.
- `delay` for "later" (reminders): `{ delay: msUntil(reminderAt) }`. If the time can change, give it a
  `jobId` and remove/re-add on change.

## 4. Process

```ts
@Processor(QUEUES.mail, { concurrency: 5 })
export class MailProcessor extends WorkerHost {
  constructor(private readonly bookings: BookingsService, private readonly mail: MailService,
              @InjectPinoLogger(MailProcessor.name) private readonly logger: PinoLogger) { super(); }

  async process(job: Job): Promise<void> {
    switch (job.name) {
      case BOOKING_JOBS.sendConfirmation: return this.sendConfirmation(sendConfirmationSchema.parse(job.data));
      default: throw new UnrecoverableError(`Unknown job ${job.name}`);
    }
  }

  private async sendConfirmation({ bookingId }: SendConfirmationData) {
    const booking = await this.bookings.findForJob(bookingId);
    if (!booking) throw new UnrecoverableError('Booking no longer exists');
    if (booking.confirmationSentAt) return;                                  // idempotent
    await this.mail.send({ to: booking.customerEmail, template: 'booking-confirmation', props: { … } });
    await this.bookings.markConfirmationSent(bookingId);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) {
    const final = job.attemptsMade >= (job.opts.attempts ?? 1) || err instanceof UnrecoverableError;
    this.logger[final ? 'error' : 'warn']({ queue: job.queueName, jobName: job.name, jobId: job.id, attemptsMade: job.attemptsMade, err }, 'Job failed');
    if (final) { /* report to error tracker; set the domain record's status to failed */ }
  }
}
```
- Validate `job.data` with its schema first. Bad data → `UnrecoverableError`.
- **Idempotency:** check the domain state before acting (`confirmationSentAt`), and use provider
  idempotency keys when the provider supports them.
- Throw to retry. `UnrecoverableError` for permanent failures (missing record, 4xx from a provider, invalid
  data).
- Jobs run without a user: use `findForJob`-style service methods that take the `orgId` from job data and
  still scope by it. Never trust a job to cross tenants.
- Long jobs: `job.updateProgress()`; process in chunks; a job should finish in minutes, not hours.

## 5. Schedules

```ts
await this.maintenanceQueue.upsertJobScheduler(
  'cleanup-pending-uploads',
  { pattern: '0 3 * * *', tz: 'UTC' },
  { name: MAINTENANCE_JOBS.cleanupPendingUploads, data: {} },
);
```
Per-org local times ("9:00 in each org's timezone"): one scheduler every 15 minutes that finds orgs whose
local time crossed the mark and enqueues one job per org (with a dedupe `jobId` including the local date).

## 6. Rules

- Nothing outside the system (email, SMS, webhooks, AI, payments) is called inside a request **unless**
  the user waits for its result (e.g. a payment redirect URL). Everything else is a job.
- Every job name is listed in the feature's `feature-plan.md` §7 Jobs, with its trigger and retries.
- The user sees job outcomes that matter (message failed, import finished) through domain status fields
  and realtime events, never only in logs.
- Graceful shutdown: workers close on SIGTERM (Nest shutdown hooks) and finish the current job.

## 7. Testing

- Processor tests call `process()` with a fake job (`{ name, data, attemptsMade, opts }`) against the real DB
  and fake providers: success, retryable failure (throws), permanent failure (`UnrecoverableError`), and run
  twice (no duplicate effect).
- Service e2e tests assert the job was **added** (`queue.getJobs(['waiting', 'delayed'])`), not its effect.
- Test setup can run queues with a Testcontainers Redis. Workers are not started in API e2e tests.

## 8. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Worker throws "maxRetriesPerRequest must be null" | shared ioredis options | `maxRetriesPerRequest: null` on the connection |
| Job runs twice | no idempotency check / retried after partial success | check domain state first; dedupe `jobId` |
| Job reads stale data | enqueued inside the transaction, ran before commit | enqueue after commit |
| Schedules duplicated | legacy repeatable API with changing options | `upsertJobScheduler` with a fixed id |
| Redis memory grows | completed/failed jobs kept forever | `removeOnComplete` / `removeOnFail` defaults |

## 9. Version notes

BullMQ 5.x: `upsertJobScheduler` replaces the older `repeat` option for repeatable jobs. `@nestjs/bullmq`
processors extend `WorkerHost` (not the old `@nestjs/bull` `@Process()` decorators).
