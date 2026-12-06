---
doc: claude-api
kind: template
copy-to: apps/api/CLAUDE.md
read-when: scaffolding (Phase 7 of the startup guide). Delete this front matter block when copying.
---

<!-- Loaded when the agent works in apps/api. Keep it under ~80 lines. Replace <placeholders>. -->

# apps/api

NestJS, organized by feature. Full rules: `docs/guidelines/backend-structure.md`.

## Layout & layering

```
src/env.ts            ONLY file that reads process.env
src/config/           typed config namespaces (inject these)
src/features/<slug>/  module, controller, service (ONE), dto/, entities/, jobs/, events/, gateway
src/providers/        outside services behind an abstract class + fake driver (storage, mail, sms, <…>)
src/infrastructure/   database, queue (queue-names.ts), cache, realtime, logger
src/common/           auth guards/decorators, errors, pagination, utils
```
Imports go downward only: `features → providers → infrastructure → config → env.ts`, all may use `common`.
A feature uses another feature only through its exported service. Cycles → use an event.

## Writing an endpoint

- Schemas and route constants come from `@<project>/contracts`. DTOs: `createZodDto(schema)`.
- Controller: route + `@RequirePermission('<slug>:<action>')` (or `@Public()` / `@NoOrg()`) +
  `@ZodSerializerDto(ResponseDto)` + Swagger summary → call **one** service method. No logic, no try/catch.
- Service: all business logic. Queries go through `scoped(access)` (tenant + permission scope). Throw
  `NotFoundError` / `ForbiddenError` / `ConflictError` / `BusinessRuleError` / `ProviderError` with a
  code from contracts `ERROR_CODES`. Return objects shaped like the contract response.
- Lists are paginated. Writes to several tables use one transaction. Emails/messages/webhooks are queued
  **after** commit.
- Recipe with code: `docs/guidelines/api-contract.md` §6.

## Data

- ORM: <TypeORM|Drizzle> → `docs/guidelines/libraries/<typeorm|drizzle>.md`.
- Entities extend `BaseEntity` / `TenantEntity` (uuid v7, timestamps, `organizationId`).
- Schema change: entity → `pnpm db:generate <kebab-name>` → **read the generated migration** → `pnpm db:migrate`
  → update `docs/implementation/<slug>/database-schema.md`. Never edit an applied migration.
- Money in integer minor units. Times in UTC. Index foreign keys and filtered/sorted columns.

## Jobs, realtime, outside services

- Queue names in `infrastructure/queue/queue-names.ts`. Processors in the feature's `jobs/`. Jobs carry IDs,
  are idempotent, declare attempts/backoff, throw `UnrecoverableError` for permanent failures.
- Realtime events `<resource>.<past-verb>`, payloads from contracts, rooms `org:<id>` / `user:<id>`.
- Third-party SDKs are imported only inside `providers/<name>/`. Every call has a timeout.

## Tests

- Unit: `*.spec.ts` next to the code. Integration: `test/<slug>.e2e-spec.ts` (Supertest + Testcontainers).
- Every endpoint: success, 400, 401, 403, 404 (incl. another org's id), and its business rules (422/409).
- Use `test/factories/` and `asUser(role)`. Providers use their fake drivers. No real network calls.

## Limits

Function ≤ 80 lines, complexity ≤ 15, depth ≤ 4, ≤ 4 params (errors). File: 400 lines is a warning to look
again, 600 the hard ceiling. Split like `docs/guidelines/code-principles.md` §4 "How to split": remove →
reuse → extract inside the same file → only then a new, well-named file. A service near the ceiling means
the feature should become two features: propose it, don't scatter files.

## Logging

`PinoLogger` injected per class. `this.logger.info({ leadId, orgId }, 'Lead assigned')`: object first,
static message, IDs only, never PII or secrets. No `console.*`.
