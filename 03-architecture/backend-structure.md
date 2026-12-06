---
doc: backend-structure
kind: rules
copy-to: docs/guidelines/backend-structure.md
applies-to: apps/api
read-when: before writing or moving any backend code
---

# Backend Structure (apps/api)

NestJS, organized **by feature**, with strict downward layering. `pnpm check:structure` enforces the
folders and file names below.

---

## 1. Layout

```
apps/api/
├── src/
│   ├── main.ts                  bootstrap only: create app, call setup(app), listen
│   ├── setup.ts                 global setup: prefix /api, versioning, helmet, CORS, cookie-parser,
│   │                            ZodValidationPipe, exception filter, logger, Swagger, shutdown hooks
│   ├── app.module.ts            imports infrastructure modules + every feature module
│   ├── env.ts                   Zod schema for process.env. THE ONLY FILE THAT READS process.env
│   │
│   ├── config/                  typed config namespaces built from env.ts
│   │   ├── app.config.ts            (port, urls, cors origins)
│   │   ├── auth.config.ts           (jwt secrets, token TTLs, cookie settings)
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── storage.config.ts
│   │   └── mail.config.ts
│   │
│   ├── features/                one folder per business feature (see §2)
│   │   ├── auth/
│   │   ├── users/
│   │   ├── health/
│   │   └── <slug>/
│   │
│   ├── providers/               adapters to OUTSIDE services, each behind an interface
│   │   ├── storage/                 storage.service.ts (interface) + local.driver.ts + s3.driver.ts + storage.module.ts
│   │   ├── mail/                    mail.service.ts + nodemailer transport + templates/ (React Email)
│   │   ├── <ai|payments|whatsapp|…>/  one folder per external service the business specs need
│   │
│   ├── infrastructure/          technical plumbing, no business rules
│   │   ├── database/                typeorm.module.ts, data-source.ts (CLI), migrate.ts (production runner), base.entity.ts, naming strategy
│   │   ├── queue/                   bullmq root module, queue-names.ts (all queue names in one place)
│   │   ├── cache/                   redis client module
│   │   ├── realtime/                socket.io Redis adapter (the gateway lives in features/realtime)
│   │   └── logger/                  nestjs-pino setup
│   │
│   └── common/                  shared, framework-level pieces used by many features
│       ├── auth/                    jwt-auth.guard.ts, permission.guard.ts, public.decorator.ts,
│       │                            require-permission.decorator.ts, no-org.decorator.ts, current-user.decorator.ts,
│       │                            current-access.decorator.ts (membership + scope), see roles-permissions.md
│       ├── errors/                  app-error.ts, all-exceptions.filter.ts, api-errors.decorator.ts (codes from contracts)
│       ├── interceptors/
│       ├── pagination/              paginate() helper + types
│       ├── utils/                   pure helpers (dates, money, phone, slug…)
│       └── types/
│
├── migrations/                  <timestamp>-<kebab-name>.ts (TypeORM) or drizzle/ (Drizzle)
├── seeds/                       seed scripts with fictional data
├── scripts/                     app-local CLI helpers (db-generate.mjs)
├── test/
│   ├── setup/                   testcontainers bootstrap, app factory, auth helpers
│   ├── factories/               entity factories (fictional data)
│   └── <slug>.e2e-spec.ts       API integration tests per feature
├── CLAUDE.md                    backend-specific agent rules (short; points here)
├── Dockerfile
├── nest-cli.json, tsconfig.json, tsconfig.build.json, vitest.config.ts, eslint.config.js
└── .env.example
```

---

## 2. A feature folder

```
src/features/<slug>/
├── <slug>.module.ts             wires everything in this folder; exports ONLY the service if others need it
├── <slug>.controller.ts         HTTP endpoints: validate → call service → return. No business logic.
├── <slug>.service.ts            ALL business logic of the feature (exactly one service)
├── <slug>.queries.ts            (optional) complex query builders / raw SQL used by the service
├── <slug>.service.spec.ts       unit tests, next to the code
├── dto/
│   └── <action>-<entity>.dto.ts     createZodDto(schemaFromContracts): e.g. create-lead.dto.ts
├── entities/
│   └── <entity>.entity.ts           TypeORM entities owned by this feature
├── jobs/                        (optional) BullMQ
│   └── <name>.processor.ts
├── events/                      (optional) cross-feature events
│   ├── <name>.event.ts
│   └── <name>.listener.ts
└── <slug>.gateway.ts            (optional) WebSocket gateway
```

### Allowed file suffixes (apps/api)
`.module.ts` `.controller.ts` `.service.ts` `.queries.ts` `.dto.ts` `.entity.ts` `.processor.ts` `.jobs.ts`
`.gateway.ts` `.event.ts` `.listener.ts` `.guard.ts` `.strategy.ts` `.decorator.ts` `.filter.ts`
`.interceptor.ts` `.pipe.ts` `.config.ts` `.driver.ts` `.transport.ts` `.adapter.ts` `.types.ts`
`.constants.ts` `.utils.ts` `.spec.ts` `.e2e-spec.ts` (`.schema.ts` only with Drizzle).
Inside `features/` every file needs one of these. In `common/`, `infrastructure/` and `providers/` plain
kebab-case names (`queue-names.ts`, `data-source.ts`) are fine too. `.tsx` only in `providers/mail/templates/`.

---

## 3. Layering (downward only)

```
features ──► providers ──► infrastructure ──► config ──► env.ts
    │            │               │
    └────────────┴───────────────┴──► common
```

| Layer | May import | May NOT import |
|---|---|---|
| `features/*` | providers, infrastructure, common, config, `@<project>/contracts`, **another feature's exported service** (through its module) | another feature's controller, entities' internals, dto, processors |
| `providers/*` | infrastructure, common, config | features |
| `infrastructure/*` | common, config | features, providers |
| `common/*` | config, contracts | features, providers, infrastructure |
| `config/*` | `env.ts` | everything else |

- **`process.env` is read only in `src/env.ts`.** Everything else injects typed config.
- **No circular feature dependencies.** If feature A must react to something in feature B and B
  already depends on A, emit an event (`@nestjs/event-emitter`) from B and listen in A.
- Entities may have TypeORM relations to entities in other features. Import the entity class only for the
  relation decorator, never to run queries from another feature's repository.

---

## 4. Responsibilities

### Controller
- Decorators only: route, `@RequirePermission(...)` or `@Public()` (one is mandatory), Swagger (`@ApiTags`, `@ApiOkResponse`…), and params using DTOs.
- Body/query/params are validated by the global `ZodValidationPipe` through `createZodDto` DTOs.
- Calls **one** service method and returns its result. No `try/catch`, no data shaping, no repositories.
- Routes come from `@<project>/contracts` route constants, so web and api can't drift.

### Service
- The **only** place with business logic for the feature. One service per feature. If it grows past
  ~400 lines, the feature is too big: split it into two features with their own slugs.
- Uses repositories (`@InjectRepository`) or `<slug>.queries.ts`. Transactions go through `DataSource.transaction`.
- Throws `AppError` subclasses / Nest HTTP exceptions with an error code from `@<project>/contracts` (`common/error-codes.ts`).
- Returns plain objects that match the contract **response schema** (map entities → response; never
  return an entity with secrets like `passwordHash`).

### Entities
- Extend `BaseEntity` from `infrastructure/database` (`id` uuid v7, `createdAt`, `updatedAt`).
- Multi-tenant products: tenant-owned entities extend `TenantEntity` (`organizationId` + index), and
  every query is scoped by the current tenant (see `auth-security.md`).
- Every table and column is documented in `docs/implementation/<slug>/database-schema.md`.

### Providers
- One folder per external service. Each has an **interface (abstract class) + one or more
  implementations**, selected by config (for example `STORAGE_DRIVER=local|s3`).
- Features depend on the abstract class, never on an SDK. That keeps tests and local dev free of real
  third-party calls.
- Each provider has a fake/demo implementation for local dev and tests when the real one needs keys.

### Jobs (BullMQ)
- Queue names live in `infrastructure/queue/queue-names.ts`. Processors live in the owning feature's `jobs/`.
- Jobs are idempotent, carry IDs not whole objects, and declare attempts/backoff. Details: `06-libraries/bullmq.md`.

---

## 5. API conventions (summary)

- Global prefix `/api`, URI versioning `/api/v1/...`.
- Swagger at `/api/docs` (disabled in production unless `SWAGGER_ENABLED=true`). Every endpoint has tags,
  a summary and response schemas.
- Every error returns the contracts `apiErrorSchema`: `{ statusCode, code, message, details?, requestId }`.
- Lists are paginated with the contracts pagination schema.
- Full rules: `03-architecture/api-contract.md`.

---

## 6. Code limits (ESLint, `@<project>/eslint-config/nest`)

| Rule | Limit |
|---|---|
| Function length | 80 lines |
| File length | 400 working size (`check:structure` warning) · 600 hard ceiling (error); declarative files exempt |
| Cyclomatic complexity | 15 |
| Nesting depth | 4 |
| Parameters | 4 (use an options object) |
| Nested ternaries | not allowed |
| `any` | not allowed |
| `console.*` | not allowed (use the injected logger) |
| `process.env` outside `src/env.ts` | not allowed |

Split the function instead of raising a limit, following "How to split" in `code-principles.md` §4 (remove,
reuse, extract in the file, and only then a new, well-named file). Never disable a rule to get green.

---

## 7. Tests (summary)
- Unit tests: `*.spec.ts` next to the code (Vitest + `unplugin-swc`).
- Integration/e2e: `test/<slug>.e2e-spec.ts`. Supertest against a real Postgres + Redis (Testcontainers).
  **Every endpoint gets at least: happy path, validation error, auth/role error.**
- Full strategy: `04-code-principles/testing-strategy.md`.
