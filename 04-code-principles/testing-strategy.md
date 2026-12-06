---
doc: testing-strategy
kind: rules
copy-to: docs/guidelines/testing-strategy.md
applies-to: whole repository
read-when: building a feature, fixing a bug, or touching test setup
---

# Testing Strategy

**Goal:** a green `pnpm check` means the app works. Tests run fast enough that nobody skips them, and they
test **behavior** (what a user or an API client sees), not implementation details.

The shape: **most tests are API integration tests** against a real database, a layer of unit tests for pure
logic, component tests for interactive UI, and a **small** set of end-to-end tests for the flows that make
money.

```
        ▲  E2E (Playwright)          few: sign-up, login, the 2–5 core business flows
       ▲▲▲ Component (RTL + MSW)     forms, interactive widgets, permission-gated UI
    ▲▲▲▲▲▲▲ API integration          EVERY endpoint: success, 400, 401/403, 404, 422
       ▲▲▲ Unit (Vitest)             pure logic: calculations, rules, mappers, schemas
```

---

## 1. Tools & locations

| Level | Tool | File | Location |
|---|---|---|---|
| Unit (api) | Vitest + `unplugin-swc` | `*.spec.ts` | next to the code |
| API integration | Vitest + Supertest + Testcontainers (Postgres, Redis) | `<slug>.e2e-spec.ts` | `apps/api/test/` |
| Unit / hooks (web) | Vitest | `*.test.ts` | next to the code |
| Component (web) | Vitest + React Testing Library + `user-event` + MSW (`jsdom`) | `*.test.tsx` | next to the code |
| Contracts | Vitest | `*.test.ts` | `packages/contracts/src/**` |
| End to end | Playwright | `<flow>.e2e.ts` | `apps/web/e2e/` |

Commands: `pnpm test` (unit, integration, component, through turbo) · `pnpm test:e2e` (Playwright) ·
`pnpm --filter @<project>/api test -- leads` (one file, while working).

---

## 2. What to test at each level

### 2.1 Unit
Test pure functions with real business rules: price/discount calculations, slot availability, status
transitions, date logic in the org timezone, permission scope resolution, entity → response mappers,
tricky Zod refinements.

**Don't** unit-test: controllers, thin services that only call a repository, simple getters, framework
wiring. Those are covered by integration tests.

### 2.2 API integration (the main layer)
Each test boots the real Nest app (same `setup(app)` as production), calls it over HTTP with Supertest, and
checks the **response** and the **database effect**.

**Required for every endpoint** (matches `api-contract.md` §9):

| Case | Checks |
|---|---|
| Success | status code, response matches the contract schema, DB row written/changed |
| 400 | invalid body/query → `VALIDATION_FAILED` with `details[]` |
| 401 | no token → `UNAUTHENTICATED` |
| 403 | a role without the permission → `FORBIDDEN` |
| 404 | missing id, **and another tenant's id** → `NOT_FOUND` |
| 422 / 409 | each business rule and conflict in the feature plan |

Also tested here: scopes (an `own`-scoped role only sees its own rows), pagination/filter/sort, idempotency
keys, `version` conflicts, side effects queued (assert the job was **added** to the queue; the processor has
its own test).

**Jobs:** call the processor's `process()` with a fake job object against the real DB. Assert the result,
the retry behavior (throws vs `UnrecoverableError`) and idempotency (running it twice changes nothing more).

**Realtime:** for each event, one test that the right room receives the right payload (socket.io-client
against the test app).

### 2.3 Component (web)
Test what the user sees and does, through `screen.getByRole` / `getByLabelText` and `user-event`:
- forms: validation messages, submit calls the API with the right body, server `400` errors land on the
  fields, `422` shows the form alert;
- loading, empty, error and success states of data screens;
- permission-gated UI (`<Can>` hides/disables the right controls);
- interactive widgets with logic (filters syncing to the URL, multi-step flows).

**Don't** test: shadcn primitives, static markup, styling, or implementation details (state values, hook
call counts). No snapshot tests.

### 2.4 End to end (Playwright)
A handful of flows through the real stack (web + api + Postgres + Redis + Mailpit), listed in the business
specs core flows:
- sign-up → verify email (read from the Mailpit API) → onboarding;
- login (+ 2FA for a platform user);
- each **core business flow** (for example lead → booking → payment), end to end;
- one permission check (a limited role can't reach an admin page).

Rules: each test creates its own org/user through API helpers (never depends on another test), uses
role/label locators, and never uses fixed `waitForTimeout`. Runs on Chromium in CI. Firefox/WebKit only if the
business specs need them.

---

## 3. Test infrastructure

### 3.1 API (`apps/api/test/setup/`)
- **One Postgres + one Redis container per test run** (Testcontainers global setup), migrations applied
  once. Never `synchronize: true`: tests run the real migrations.
- **Isolation:** truncate all tables (except migrations) before each test file, and create fresh data per
  test. Test files run in parallel with **one database per worker** (`<db>_<workerId>`).
- `createTestApp()` returns the booted app + helpers. `asUser(role, { org })` returns a Supertest agent
  with a valid access token and `X-Org-Id`.
- **Factories** (`test/factories/`): `createOrg()`, `createUser({ role })`, `createLead({ orgId, … })`,
  building valid fictional data with sensible defaults, overridable per test. No shared fixture files.
- **Providers are faked, not mocked per test:** the test module uses each provider's fake implementation
  (`FakeMailProvider`, `FakeWhatsAppProvider`, local storage driver in a temp dir). Fakes record calls, so
  tests assert "an email to X with template Y was sent".
- Time: inject a `Clock` provider. Tests set it. No real `sleep`.

### 3.2 Web
- `src/test/setup.ts`: RTL cleanup, `jest-dom` matchers, MSW server (`onUnhandledRequest: 'error'`).
- `src/test/render.tsx`: `renderWithProviders(ui, { route, user, permissions })` wraps the query client
  (retries off), router, auth and theme providers.
- MSW handlers per feature in `features/<slug>/api/<slug>.handlers.ts`, built from **contract types and
  factory data**, so mocks can't drift from the API shape.

### 3.3 E2E
- `docker compose` services + the built apps (or `pnpm dev`) with a dedicated test database.
- API helpers in `e2e/support/` create data directly through the API (faster than clicking through setup).
- Traces and screenshots on failure, uploaded as CI artifacts.

---

## 4. Rules

1. **Tests ship with the code.** A feature isn't done without its integration tests (and component tests for
   its forms). An endpoint without the §2.2 cases fails review.
2. **Bug fix = failing test first.** Reproduce the bug in a test, then fix it.
3. **Don't mock what you own.** Use the real DB, the real Nest app, the real schemas. Mock (fake) only the
   outside world: third-party providers, time, and the network in component tests.
4. **Test behavior, not implementation.** A refactor that keeps behavior must not break tests.
5. **Arrange–Act–Assert**, one behavior per test. The name says the behavior:
   `it('returns 404 for a lead in another organization')`.
6. **No flaky tests.** A flaky test is fixed or deleted the same day. Never retried into green, never `.skip`
   without an issue link.
7. **Fictional data only.** No real names, phone numbers or emails (use `example.com`, `+92300000xxxx`-style
   test numbers).
8. **Fast:** the whole `pnpm test` should stay under ~3 minutes locally. Slow tests are a bug.

---

## 5. Coverage

Coverage is a signal, not a goal. No global % gate. What's required is the **case list** in §2.2 for every
endpoint and the flows in §2.4. CI reports coverage for `apps/api/src/features/**` so gaps are visible.
A feature service under ~70% line coverage is a review question.

---

## 6. CI

GitHub Actions on every PR: install → lint → typecheck → `check:structure` → `check:docs` → `pnpm test`
(Testcontainers runs on the Ubuntu runner's Docker) → build. `pnpm test:e2e` runs on PRs to `main` and before
deploy. Any failure blocks the merge. Details: `02-startup/tooling.md`.

---

## 7. Checklist (per feature)

- [ ] `test/<slug>.e2e-spec.ts`: every endpoint has success, 400, 401, 403, 404 (incl. cross-tenant) and its business-rule cases.
- [ ] Scopes tested for each role that has a limited scope.
- [ ] Unit tests for the feature's pure business logic.
- [ ] Jobs: processor test incl. retry/unrecoverable and idempotency.
- [ ] Web: component tests for forms and permission-gated UI. MSW handlers from contract types.
- [ ] If the feature is part of a core flow: the Playwright flow updated.
- [ ] `pnpm check` green.
