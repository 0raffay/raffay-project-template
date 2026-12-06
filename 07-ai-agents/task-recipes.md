---
doc: task-recipes
kind: rules
copy-to: docs/guidelines/task-recipes.md
applies-to: whole repository
read-when: doing one of the common tasks below (find it, follow its steps in order)
---

# Task Recipes

Step lists for the tasks that come up every week. Each one lists the **files**, the **docs** and the
**tests** to touch, in order. The linked guideline has the details and code. If a task isn't here, follow
the closest recipe and the agent workflow.

`<slug>` = feature slug · `§7` = the feature's `feature-plan.md` As built section.

---

## Data & API

### 1. Add an endpoint to an existing feature
1. Contracts `<slug>/`: request/query/response schemas, path constant in `<slug>.routes.ts`, new error
   codes in `common/error-codes.ts`.
2. API: DTOs (`createZodDto`) → service method (scoped, typed errors) → controller method
   (`@RequirePermission`, `@ZodSerializerDto`, Swagger summary).
3. New permission? → recipe 6.
4. Tests `test/<slug>.e2e-spec.ts`: success, 400, 401, 403, 404 (+ cross-tenant), business rules.
5. Web: service fn → key in `<slug>.keys.ts` → hook in `<slug>.api.ts` → MSW handler.
6. Docs: §7 Endpoints.
Guide: `api-contract.md` §6, §9.

### 2. Add a field to an existing resource
1. Entity column → `pnpm db:generate add-<field>-to-<table>` → read the migration (nullable or a default for
   existing rows; backfill if needed) → `pnpm db:migrate`.
2. Contracts: add to the response schema (and create/update schemas if writable).
3. Service mapping (entity → response). Filter/sort? Add to the list query schema allow-list + an index.
4. Web: form field / table column / detail view.
5. Tests: e2e asserts the field round-trips. Component test if the form changed.
6. Docs: `database-schema.md` (column + migration line).

### 3. Add a new table to a feature
1. Plan it in `database-schema.md` first (columns, types, nulls, indexes, FKs, `ON DELETE`).
2. Entity in `entities/` extending `TenantEntity` (tenant data) or `BaseEntity`. Index every FK.
3. Generate + review + run the migration. Add factories in `test/factories/`.
4. Continue with recipe 1 for its endpoints.
Guide: `libraries/typeorm.md` (or `drizzle.md`).

### 4. Rename or remove a column safely (data in production)
Expand → migrate → contract, across releases:
1. **Release 1:** add the new column, write to both, backfill in a migration or job, read from the new one.
2. **Release 2:** stop writing the old column, remove it from contracts/web.
3. **Release 3:** drop the old column in a migration.
Never rename/drop in one step when the table has production data. **Stop and ask** before any drop.

### 5. Add a business rule / error case
1. Add the code to contracts `ERROR_CODES` and a friendly message in web `lib/api/error-messages.ts`.
2. Service throws `BusinessRuleError('<CODE>', '<plain message>')` (422) or `ConflictError` (409).
3. e2e test for the rule. Web: form-level alert or toast shows it (check the copy against DESIGN.md voice).
4. Docs: feature-plan §4 edge cases (and Change log if it's new behavior).
Guide: `error-handling-logging.md`.

### 6. Add or change a permission
1. `docs/product/roles-permissions.md` matrix first → **stop and ask** if it changes who can do what.
2. Contracts `auth/permissions.ts`: permission + `ROLE_PERMISSIONS` scopes.
3. Controller `@RequirePermission`. Scope handling in the service via `scoped(access)`.
4. Web: `<Can>` / `useCan()` around the UI.
5. Tests: each role that gains/loses access, plus scope (own/assigned/team).
6. Docs: §7 Permissions.
Guide: `auth-security.md`, `roles-permissions.md`.

---

## Frontend

### 7. Add a page
1. Page component `features/<slug>/pages/<name>.page.tsx` (composes components, reads params/search).
2. Thin route file under the right layout (`_app`, `_public`, `_auth`, `_marketing`); search-param schema
   from contracts for list pages; `beforeLoad` permission check if gated.
3. Navigation entry (sidebar/menu) if the page is top-level, gated with `<Can>`.
4. Loading (skeleton), empty, error, success states. Page title.
5. Component test for the states. Docs: §7 Pages.
Guide: `frontend-structure.md`, `libraries/tanstack-router.md`.

### 8. Add a list screen (table + filters + pagination)
1. API list endpoint with `paginationQuerySchema.extend({...filters, sort})` (recipe 1).
2. Route `validateSearch` with the same list query schema → filters live in the URL.
3. `useXxxList(search)` with `placeholderData: keepPreviousData`.
4. DESIGN.md table pattern: toolbar (search, filters, actions), table, pagination, empty state (no data vs.
   no results for filters), row actions gated with `<Can>`.
5. Tests: filter changes update the URL and the request.

### 9. Add a form (create/edit)
1. TanStack Form with the contract schema (`createXxxSchema` / `updateXxxSchema`) as the validator.
2. shadcn form fields per DESIGN.md (labels, help text, error placement). Submit button shows pending state.
3. Mutation hook with `meta: { errorHandled: true }`: map 400 `details` onto fields; 409/422 → form alert.
4. On success: invalidate keys, toast, close/navigate.
5. Edit forms send `version` when the resource uses optimistic concurrency.
6. Component test: validation, submit body, server errors.
Guide: `libraries/tanstack-form.md`.

### 10. Add a UI component or design token
1. Need a new token or component pattern? Update `DESIGN.md` first → **stop and ask**.
2. Token: `pnpm design:tokens` regenerates `theme.css`.
3. shadcn component: **only** `pnpm dlx shadcn@latest add <name>`, never written or pasted by hand (CLI
   fails → stop and ask) → adjust it to DESIGN.md §11 in `components/ui/`.
4. Shared app component → `components/shared/` (used by 2+ features), otherwise in the feature.
Guide: `design-implementation.md`, `libraries/shadcn-ui.md`.

---

## Background work & integrations

### 11. Add a background job
1. Queue name in `infrastructure/queue/queue-names.ts` (or reuse the feature's queue).
2. Job data schema (IDs only) + processor in `features/<slug>/jobs/<name>.processor.ts`: idempotent,
   `attempts` + backoff, `UnrecoverableError` for permanent failures, domain status updated on final failure.
3. Enqueue from the service **after** the transaction commits.
4. Tests: processor against the real DB (success, retryable failure, unrecoverable, run twice).
5. Docs: §7 Jobs.
Guide: `libraries/bullmq.md`.

### 12. Add a scheduled task (cron)
BullMQ repeatable job (survives restarts and runs once across instances) with a stable `jobId`, the cron
pattern and the timezone. Org-local schedules ("9am in each org's timezone") → one cron that finds due orgs.
Docs: §7 Jobs (with the schedule).

### 13. Add a realtime event
1. Payload schema in contracts `<slug>.events.ts`, name `<resource>.<past-verb>`.
2. Emit from the service after commit to `org:<id>` or `user:<id>`.
3. Web: subscribe in the feature hook, update or invalidate the query cache.
4. Test: the right room receives the payload. Docs: §7 Realtime.
Guide: `libraries/websockets.md`.

### 14. Add an email
1. React Email template in `providers/mail/templates/<name>.tsx` using DESIGN.md email tokens.
2. Send through `MailService` from a job (never inline in a request).
3. Preview in Mailpit. Test: the fake mail provider recorded the right template and recipient.
4. Docs: §7 Emails & notifications.
Guide: `libraries/email.md`.

### 15. Add an external integration (provider)
1. **Stop and ask** if it's a new paid service.
2. `providers/<name>/`: abstract class (what the app needs, not the SDK's shape) + real driver + **fake
   driver**, selected by `<NAME>_DRIVER`. Timeouts, `ProviderError` translation, retries via jobs.
3. Env vars (recipe 18), secrets encrypted at rest if stored per tenant.
4. Tests use the fake driver. One manual check against the provider's sandbox.
5. Docs: an optional `docs/implementation/<slug>/<provider>.md` for quirks and limits.

### 16. Receive a webhook
1. `POST /api/v1/webhooks/<provider>`, `@Public()`, raw body for signature verification.
2. Verify signature → store the event id (idempotency) → enqueue a job → return 200 fast.
3. The job does the work. Tests: bad signature 401, duplicate ignored, valid → job queued.
Guide: `auth-security.md` (webhooks).

### 17. Add file uploads to a resource
`POST /uploads` → upload to the returned target → send `fileId` with the resource. Validate type/size on the
server, attach with a FK to the files table, serve via signed URL or the files endpoint.
Guide: `libraries/file-storage.md`.

---

## Config, deps, fixes

### 18. Add an env var
Follow the checklist in `environment-config.md` §7 (schema, `.env.example`, production example, config
namespace, §7 Env vars, set on the VM before deploying).

### 19. Add a dependency
Is it already covered by the stack? → use that. Otherwise `pnpm --filter <app> add <pkg>` (narrowest
workspace) → one line in README Tech Stack (what + why). Core replacements → **stop and ask**.

### 20. Fix a bug
1. Reproduce: write a failing test at the lowest level that shows it (e2e for API behavior, component for UI).
2. Fix the cause, not the symptom. Check for the same bug in sibling code.
3. `pnpm check`. Commit `fix(<slug>): …` with the test.
4. If the fix changes intended behavior → update the plan + Change log, and ask first.
