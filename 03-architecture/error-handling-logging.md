---
doc: error-handling-logging
kind: rules
copy-to: docs/guidelines/error-handling-logging.md
applies-to: apps/api, apps/web
read-when: throwing, catching or showing an error; adding logs; calling an external service; writing a job
---

# Error Handling & Logging

Errors are **expected** (the user or the world did something we planned for: invalid input, slot
taken, provider down) or **unexpected** (bugs). Expected errors become clear messages with a contract
error code. Unexpected errors become a generic message for the user and a loud, traceable log and
alert for us. **Nothing is swallowed.**

---

## 1. Rules (both apps)

1. **Never swallow.** No empty `catch`, no `catch { return null }`, no "log and continue" unless the
   code says why continuing is correct (`// non-critical: …`).
2. **Catch only to add something:** translate (SDK error → `ProviderError`), add context (rethrow with
   `cause`), clean up (`finally`), or recover with a real fallback.
3. **Throw typed errors with a contract code** (`@<project>/contracts` `ERROR_CODES`). Never throw strings
   or plain `Error` for expected cases.
4. **One place turns errors into responses** (API: the exception filter; web: the API client + query
   defaults). Feature code doesn't build error JSON or toasts by hand.
5. **Every log line and every error response carries the `requestId`**, so a user's screenshot leads straight
   to the logs.
6. **No `console.*`.** Use the logger (lint-enforced).

---

## 2. API errors

### 2.1 Error classes (`apps/api/src/common/errors/app-error.ts`)

| Class | Status | Use for | Default code |
|---|---|---|---|
| `AppError` (base) | any | base class: `code`, `status`, `message`, `details?`, `cause?` | |
| `NotFoundError` | 404 | missing **or other-tenant** record | `NOT_FOUND` |
| `ForbiddenError` | 403 | allowed to be here, not to do this | `FORBIDDEN` |
| `ConflictError` | 409 | duplicate, version mismatch, state conflict | `ALREADY_EXISTS` / `VERSION_CONFLICT` |
| `BusinessRuleError` | 422 | a valid request that breaks a rule | feature code, e.g. `BOOKING_SLOT_TAKEN` |
| `ProviderError` | 502 / 503 | an external service failed or is unavailable | `PROVIDER_UNAVAILABLE` (+ `provider` in details) |

```ts
throw new BusinessRuleError('BOOKING_SLOT_TAKEN', 'That time slot was just booked. Pick another one.');
throw new ProviderError('whatsapp', 'Message could not be sent right now.', { cause: err });
```

Validation errors (400) come from the global `ZodValidationPipe`. Auth errors (401/403) come from guards.
Feature code doesn't throw those.

### 2.2 The exception filter (`all-exceptions.filter.ts`, global)

Maps everything to the contract `apiErrorSchema`:

| Caught | Becomes |
|---|---|
| `AppError` subclasses | its status / code / message / details |
| `ZodValidationException` | 400 `VALIDATION_FAILED`, `details[]` = `{ path, code, message }` per issue |
| `ThrottlerException` | 429 `RATE_LIMITED` |
| Nest `HttpException` (from guards / libraries) | its status, with a code mapped from the status |
| DB unique violation (`23505`) | 409 `ALREADY_EXISTS` (+ the constraint name mapped to a field, when known) |
| DB foreign-key violation (`23503`) | 409 `CONFLICT` ("still in use") |
| Anything else | **500 `INTERNAL_ERROR`**, generic message. The real error is logged + reported. |

Logging by status: `5xx` → `error` (with stack) + error tracker · `429` and `403` → `warn` ·
`400`, `401`, `404`, `409`, `422` → `info` (these are expected).

### 2.3 External services (providers)
- Every SDK/HTTP call to a third party is wrapped in its provider class. Its errors are translated to
  `ProviderError` with `{ provider, operation, retryable }`.
- Timeouts on every outbound call (default 10s, configurable per provider). No call without a timeout.
- Log each call at `debug` (provider, operation, duration, status). Log failures at `warn`, or `error` when
  they're final.

### 2.4 Background jobs (BullMQ)
- **Throw to retry.** Jobs declare `attempts` + exponential `backoff`.
- **Permanent failures** (bad data, a deleted record, a 4xx from a provider) throw BullMQ
  `UnrecoverableError` so they aren't retried.
- On **final failure**: log `error` with `{ queue, jobName, jobId, orgId, attemptsMade }`, report to the error
  tracker, and update the domain record's status (for example `message.status = 'failed'`), so the user sees it
  in the UI. Failed jobs stay inspectable (Bull Board in the platform admin, or `removeOnFail: false` for N days).
- Details: `06-libraries/bullmq.md`.

### 2.5 Process level
- `unhandledRejection` / `uncaughtException` → log `fatal` and exit with code 1. Docker restarts the container.
  Never keep running in an unknown state.
- `app.enableShutdownHooks()`: on SIGTERM, stop taking requests, finish in-flight requests and jobs (with a
  timeout), close the DB and Redis connections.

---

## 3. Logging (API)

### 3.1 Setup
- `nestjs-pino`: **JSON** in production, `pino-pretty` in development.
- Level from `LOG_LEVEL` (default `info` in production, `debug` in development).
- `pino-http` logs one line per request: `method`, route path (not the query string), `statusCode`,
  `responseTime`, `requestId`, `userId`, `orgId`. `/api/health` is skipped.
- **Request ID:** taken from `X-Request-Id` (set by Caddy) or generated (UUID v7). Returned in the
  `X-Request-Id` response header and in every error body. Propagated to jobs (`job.data.requestId`) and
  outbound provider calls.
- **Redaction:** the paths listed in `auth-security.md` §9 (auth headers, cookies, passwords, tokens, codes,
  secrets) plus any PII fields a feature declares. Bodies are never logged by default.

### 3.2 How to log
```ts
constructor(@InjectPinoLogger(LeadsService.name) private readonly logger: PinoLogger) {}

this.logger.info({ leadId, orgId, assignedToId }, 'Lead assigned');   // object first, short static message
```
- Short static messages (searchable), with variables in the object. No string interpolation.
- Use IDs, never names, phone numbers, emails or message contents.

| Level | Use for |
|---|---|
| `fatal` | process is about to exit |
| `error` | an unexpected failure, or a final job failure: someone should look |
| `warn` | a degraded but handled situation: a provider retry, rate limiting, a suspicious auth event |
| `info` | important business events (`booking.created`, `payment.confirmed`, `member.invited`), job completed, startup |
| `debug` | provider call details, query timings, branch decisions (off in production) |
| `trace` | almost never |

### 3.3 Where logs go
Container stdout → Docker `json-file` driver with rotation (`max-size`, `max-file`) on the VM. Optional
shipping to Loki/Grafana or a hosted service. Configured in `09-deployment/`.

---

## 4. Error tracking & monitoring

- **Sentry-compatible SDK** (`@sentry/nestjs`, `@sentry/react`). Enabled only when `SENTRY_DSN` /
  `VITE_SENTRY_DSN` is set. Works with Sentry SaaS or self-hosted **GlitchTip**.
- Reports: unexpected 5xx, final job failures, process crashes, React error boundary catches.
  Not reported: expected 4xx.
- Tags: `environment`, `release` (git SHA via `APP_VERSION`), `orgId`, `userId` (id only).
  `sendDefaultPii: false`, and the same redaction list as logs.
- Health: `GET /api/health` (DB + Redis via terminus) is used by Docker and an external uptime monitor.

---

## 5. Web errors

### 5.1 Normalizing (`lib/api/api-error.ts`)
The axios client turns every failure into one `ApiError` class:

| Situation | `ApiError.code` |
|---|---|
| Response with the contract error body | the body's `code` (+ `status`, `details`, `requestId`) |
| No response (offline, DNS, CORS) | `NETWORK_ERROR` |
| Timeout (default 20s) | `TIMEOUT` |
| A body that isn't the contract shape | `UNKNOWN_ERROR` |

`lib/api/error-messages.ts` maps codes to friendly, translatable messages, with an optional action
("Reload", "Sign in again", "Upgrade plan"). Code-specific copy overrides the server message. Otherwise
the server's `message` is shown.

### 5.2 TanStack Query defaults (`lib/query-client.ts`)
- **Queries:** retry up to 2 times only for `NETWORK_ERROR`, `TIMEOUT` and 5xx. Never retry 4xx. Screens show
  the **error state** (DESIGN.md §11) with "Try again" (which calls `refetch`).
- **Mutations:** no retry. The global `onError` shows an **error toast** with the mapped message, unless the
  mutation sets `meta: { errorHandled: true }` (forms that show the error inline).
- 401 is handled by the auth interceptor (refresh or sign out). Never toast it.

### 5.3 Forms
- `400 VALIDATION_FAILED`: map `details[].path` onto the form fields (the TanStack Form field meta). Focus
  the first one.
- `409` / `422`: form-level alert above the submit button with the mapped message. Keep the user's input.
- Client-side validation uses the same contract schema, so most 400s never reach the server.

### 5.4 Rendering errors
- `__root.tsx` and each layout route define `errorComponent` (the full-page error state with the request ID and
  "Go home") and `notFoundComponent`.
- Regions that can fail on their own (charts, widgets, side panels) are wrapped in an error boundary
  (`components/shared/error-boundary.tsx`) so one broken widget doesn't blank the page.
- Boundaries report to the error tracker.

### 5.5 Client logging
`lib/logger.ts`: `debug`/`info` only in development. In production, `warn`/`error` become error-tracker
breadcrumbs/events. `console.*` is lint-banned everywhere else.

---

## 6. Writing error messages

Follow DESIGN.md §14: **what happened + what to do**, in plain words, without blame and without codes in the
headline. Show the request ID small and copyable on full-page errors and in "contact support" flows.

| ❌ | ✅ |
|---|---|
| `Error 422` | That time slot was just booked. Pick another one. |
| `Invalid input` | Enter the phone number with its country code, like +92 300 1234567. |
| `Something went wrong` (for a provider outage) | WhatsApp isn't responding right now. We'll retry automatically. |

---

## 7. Env vars

| Variable | App | Purpose |
|---|---|---|
| `LOG_LEVEL` | api | `fatal`…`trace` |
| `LOG_PRETTY` | api | pretty logs (development) |
| `SENTRY_DSN`, `SENTRY_ENVIRONMENT`, `SENTRY_TRACES_SAMPLE_RATE` | api | error tracking (optional) |
| `VITE_SENTRY_DSN` | web | error tracking (optional) |
| `APP_VERSION` | both | release tag (git SHA, injected at build) |

---

## 8. Checklist

- [ ] Expected failures throw an `AppError` subclass with a contract error code. A new code is added to `ERROR_CODES` and to `error-messages.ts`.
- [ ] No empty/silent catches. External calls have timeouts and are translated to `ProviderError`.
- [ ] Jobs: retries configured, permanent failures marked unrecoverable, final failure visible in the UI.
- [ ] Logs: object + static message, IDs only, no PII or secrets, correct level.
- [ ] UI: error state for queries, inline errors for forms, toast for other mutations.
- [ ] e2e tests cover the main 4xx paths of each endpoint.
