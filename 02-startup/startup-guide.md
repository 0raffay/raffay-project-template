---
doc: startup-guide
kind: rules
applies-to: a new project, from empty folder to the first feature
read-when: setting up a new project from this library (follow it in order)
---

# Startup Guide

The ordered steps to turn an empty folder + a business specs doc into a running, checked, documented
foundation, ready for feature work. **Follow the phases in order.** Each ends with a commit and a
"done when" check. `BOOTSTRAP.md` (library root) says when to stop for human approval. This guide says
**what to build**.

> Commands use `<project>` for the product slug. Install the **latest stable** versions (`tech-stack.md`).
> Never copy version numbers from these docs.

---

## Phase 0 · Prerequisites

- Node **Active LTS** (via `nvm`/`fnm`), `corepack enable` (provides pnpm), Docker + Docker Compose, git.
- Inputs in hand: `business-specs.md` (from `01-business/business-specs.template.md`), and optionally
  `roles-permissions.md`. If roles-permissions is missing, draft it from the specs' users/roles section
  using `01-business/roles-permissions.template.md` → **approval checkpoint**.

**Done when:** `node -v`, `pnpm -v`, `docker compose version` work, and the product docs are approved.

---

## Phase 1 · Repository skeleton

1. `git init`, create the root layout from `monorepo-structure.md` §1 (empty folders get a `.gitkeep`).
2. Root `package.json`: `"private": true`, `packageManager: "pnpm@<latest>"`, `engines.node`, the root
   scripts from `monorepo-structure.md` §4. Dev deps: `turbo`, `yaml` (design tokens script), `prettier`, `prettier-plugin-tailwindcss`,
   `husky`, `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`.
3. `pnpm-workspace.yaml` (`apps/*`, `packages/*`), `turbo.json` (tasks from `monorepo-structure.md` §4),
   `.nvmrc`, `.editorconfig`, `.gitattributes`, `.gitignore`, `.prettierrc`, `.prettierignore`,
   `commitlint.config.mjs`, `.vscode/` (`tooling.md`).
4. `packages/tsconfig` (`base`, `nest`, `react`) and `packages/eslint-config` (`base`, `nest`, `react`)
   exactly as in `tooling.md` §1–2.
5. `pnpm install`, `pnpm exec husky init`, write `.husky/pre-commit` and `.husky/commit-msg` (`tooling.md` §4).
   The docs-check line is added in Phase 8 once the script exists.

**Commit:** `chore: scaffold monorepo`
**Done when:** `pnpm install` succeeds and a test commit with a bad message is rejected.

---

## Phase 2 · Contracts package

`packages/contracts` (`@<project>/contracts`), built with `tsup` (ESM + CJS + d.ts), only dependency `zod`.

- `common/primitives.ts`: `idSchema` (uuid), `emailSchema`, `phoneSchema` (E.164), `timestampSchema`,
  `dateSchema` (`YYYY-MM-DD`), `moneySchema`, `sortSchema(fields)`.
- `common/pagination.schema.ts`: `paginationQuerySchema`, `paginatedResponse(schema)`, cursor variants.
- `common/api-error.schema.ts` + `common/error-codes.ts` (the base codes from `api-contract.md` §4).
- `auth/`: auth request/response schemas (`auth-security.md`) and `permissions.ts` built from
  `docs/product/roles-permissions.md` (`PERMISSIONS`, `ROLE_PERMISSIONS`, `PLATFORM_ROLE_PERMISSIONS`).
- `index.ts` re-exports everything. Unit tests for primitives and the permission map.

**Commit:** `feat(contracts): add shared primitives, errors and permissions`
**Done when:** `pnpm --filter @<project>/contracts build test` passes.

---

## Phase 3 · Local services

`docker-compose.yml`: **Postgres** (with a healthcheck), **Redis**, **Mailpit** (SMTP 1025, UI 8025), and
**MinIO** under a `storage-s3` profile (optional). Named volumes, ports bound to `127.0.0.1`, credentials
matching `.env.example` defaults.

**Done when:** `docker compose up -d` → all healthy, and Mailpit UI opens on `http://localhost:8025`.

---

## Phase 4 · API foundation (`apps/api`)

Build the layout from `backend-structure.md` by hand (no `nest new` boilerplate left behind).

1. **Install:** NestJS core/platform-express/config/swagger/terminus/throttler/event-emitter/schedule, the
   ORM (`typeorm` + `@nestjs/typeorm` + `pg`, or Drizzle when asked), `nestjs-zod`, `nestjs-pino` +
   `pino-http` (+ `pino-pretty` dev), `@nestjs/bullmq` + `bullmq` + `ioredis`, `@nestjs/passport` +
   `passport-jwt` (+ `passport-google-oauth20` if Google is on), `argon2`, `otplib`, `helmet`,
   `cookie-parser`, `nodemailer` + `@react-email/components`, `@aws-sdk/client-s3`, `socket.io` +
   `@nestjs/websockets` + `@nestjs/platform-socket.io` + `@socket.io/redis-adapter`, `date-fns` +
   `date-fns-tz`, `uuid` (v7). Dev: `vitest`, `unplugin-swc`, `@swc/core`, `supertest`,
   `@testcontainers/postgresql`, `@testcontainers/redis`.
2. **Boot:** `env.ts` + `config/*` (`environment-config.md`), `main.ts`, `setup.ts` (prefix, versioning,
   helmet, CORS, cookies, `ZodValidationPipe`, `ZodSerializerInterceptor`, exception filter, logger,
   Swagger, shutdown hooks).
3. **Infrastructure:** `database/` (module, `data-source.ts` for the CLI, `BaseEntity`, `TenantEntity`,
   snake_case naming strategy), `queue/` (root module, `queue-names.ts`), `cache/`, `realtime/` (Redis
   adapter), `logger/` (`error-handling-logging.md` §3).
4. **Common:** `errors/` (`AppError` family + filter), `auth/` (guards, decorators, `scoped(access)`),
   `pagination/`, `utils/`, `Clock` provider.
5. **Providers** (each with a fake/dev driver): `storage/` (local + s3), `mail/` (SMTP → Mailpit),
   `sms/` (dev driver logs the code) if phone OTP is on, plus one folder per integration the specs list
   (stubbed with its fake driver for now).
6. **Foundation features** (built for every project; see §"Foundation features" below).
7. **Migrations:** generate the initial migration from the entities and **review it by hand**.
   `seeds/`: a dev seed with fictional org, users per role, and a platform admin.
8. **Tests:** `test/setup/` (Testcontainers, `createTestApp`, `asUser`), `test/factories/`, and the e2e
   specs for the foundation features (`testing-strategy.md`).

**Commit(s):** one per step is fine (`feat(api): …`).
**Done when:** `pnpm --filter @<project>/api test` passes, `pnpm dev` serves `/api/health` = ok, and
Swagger at `/api/docs` lists the auth and org endpoints.

### Foundation features

| Feature slug | What | Notes |
|---|---|---|
| `health` | `GET /api/health` (DB, Redis) | public, unversioned |
| `auth` | sign-up, verify email, login, refresh, logout, password reset, the enabled sign-in methods, 2FA | `auth-security.md` §3 |
| `users` | `GET/PATCH /me`, avatar upload, sessions list + revoke | |
| `organizations` | create org (on sign-up/onboarding), org settings, switch org | single-business products: one org from seed, switcher hidden |
| `members` | invite, accept, change role, suspend, remove | `roles-permissions` memberships |
| `audit-logs` | write helper + `GET /audit-logs` for admins | `roles-permissions` §9 |
| `uploads` | `POST /uploads` → upload target → `fileId`, `GET /files/:id`, cleanup job | `06-libraries/file-storage.md` |
| `realtime` | the socket gateway (auth, `org.join`) + `RealtimeService` used by other features | `06-libraries/websockets.md` |
| `notifications` | in-app notifications + realtime push (only if the specs need them) | optional |
| `platform` | platform admin: org list, user lookup, audited "view as" | `auth-security.md`, platform roles |

---

## Phase 5 · Design system

1. Pick the closest reference(s) in `05-design/references/README.md` for the product's brand and look
   (business specs "Brand and look").
2. Write `DESIGN.md` from `05-design/DESIGN.template.md`: tokens for both themes, typography, components,
   marketing sections. → **approval checkpoint** (share the palette, type scale and a sample screen
   description).

**Commit:** `docs(design): add DESIGN.md`

---

## Phase 6 · Web foundation (`apps/web`)

1. `pnpm create vite apps/web --template react-ts`, then reshape to `frontend-structure.md` (remove demo
   files, add `env.ts`, folders).
2. **Install:** `@tanstack/react-router` + `@tanstack/router-plugin`, `@tanstack/react-query` (+ devtools),
   `@tanstack/react-form`, `@tanstack/react-table`, `axios`, `tailwindcss` + `@tailwindcss/vite`, `motion`, `lucide-react`,
   `sonner`, `date-fns`, `socket.io-client`, `@<project>/contracts` (`workspace:*`). Dev: `vitest`,
   `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, `msw`,
   `@playwright/test`.
3. `pnpm dlx shadcn@latest init`, then add the base components DESIGN.md uses (button, input, label, form
   pieces, dialog, sheet, dropdown-menu, select, tabs, table, card, badge, avatar, tooltip, skeleton, sonner,
   sidebar, command, popover, calendar), all in one `pnpm dlx shadcn@latest add …` call. Every file in
   `components/ui/` comes from the CLI, never written by hand (`libraries/shadcn-ui.md` §2).
4. `pnpm design:tokens` (or write `theme.css` by hand until the script exists) → `styles/globals.css`
   imports it (`design-implementation.md`).
5. `lib/api` (axios client, `ApiError`, refresh interceptor, `error-messages.ts`), `lib/query-client.ts`,
   `lib/socket.ts`, `providers/` (query, auth, theme, socket), `useCan` / `<Can>`.
6. **Routes and layouts:** `__root.tsx` (error + not-found components), `_marketing` (landing page from
   DESIGN.md marketing sections), `_auth` (sign-in, sign-up, verify, reset, 2FA, accept invite), `_app`
   (sidebar shell, org switcher, user menu, theme toggle), `_public` (if the specs have public pages).
7. **Foundation screens:** the auth flows, onboarding (create org), profile + sessions, org settings,
   members + invites, audit log, platform admin (if platform roles exist). Each with loading/empty/error
   states.
8. **Tests:** `src/test/setup.ts`, `render.tsx`, MSW handlers; component tests for auth forms; Playwright
   config + `e2e/auth.e2e.ts` (sign-up → Mailpit verify → onboarding → sign out → sign in).

**Done when:** `pnpm dev` → sign up, verify via Mailpit, create an org, invite a member, switch theme, all
in the browser; `pnpm test` and `pnpm test:e2e` pass.

---

## Phase 7 · Docs & agent files

- `docs/product/`: the approved `business-specs.md`, `roles-permissions.md`.
- `docs/guidelines/`: copy every library doc with a `copy-to` front-matter field to that path (strip the
  library-only front matter keys, keep `read-when`). Copy the 06-libraries guides for libraries in use.
- `docs/implementation/<slug>/` for each foundation feature: `feature-plan.md` (Plan marked "foundation,
  pre-approved", As built §7 filled) and `database-schema.md`.
- `CLAUDE.md`, `apps/api/CLAUDE.md`, `apps/web/CLAUDE.md` from `07-ai-agents/CLAUDE.{root,api,web}.template.md` (fill the placeholders, drop the front matter and comments).
- `README.md` from `08-docs/project-README.template.md`. `CHANGELOG.md` from its template.

**Commit:** `docs: add product, guideline and implementation docs`

---

## Phase 8 · Scripts, hooks, CI

- `scripts/`: copy the library's `scripts/` folder as is, then copy `08-docs/feature-plan.template.md` and
  `database-schema.template.md` into `scripts/templates/docs/`. It holds `check-structure`, `check-docs`, `check-docs-staged`, `new-feature` (+ `templates/`),
  `design-tokens`, `agent-post-edit` (`tooling.md` §5).
- Add the docs check to `.husky/commit-msg`. `.claude/settings.json` registers `agent-post-edit` as a
  PostToolUse hook on Edit/Write.
- `.github/workflows/ci.yml` (`tooling.md` §7), `.github/pull_request_template.md` (`git-workflow.md` §3),
  Renovate config.
- Deployment files (`Dockerfile`s, `deploy/`) from `09-deployment/` — can wait until the first deploy, but
  the Dockerfiles should build from day one.

**Done when:** `pnpm check` passes locally and in CI, and `pnpm new:feature demo` creates all four folders
(then delete the demo).

---

## Phase 9 · Hand-off to feature work

1. List the business specs' **[v1] pillars** as features (slug, one line, dependencies) in the README
   roadmap section, in build order. → **approval checkpoint**
2. For each feature, in order: `pnpm new:feature <slug>` → write the Plan (§1–6) + `database-schema.md` →
   **stop for approval** → build → `pnpm check` → update As built → commit (`07-ai-agents/agent-workflow.md`).

---

## Foundation "done" checklist

- [ ] `pnpm install && docker compose up -d && pnpm dev` works on a clean clone with only `cp .env.example .env`.
- [ ] Sign-up → email verification (Mailpit) → onboarding → app shell works, both themes.
- [ ] Every enabled sign-in method works with its dev driver. 2FA works for a platform admin.
- [ ] Roles from `roles-permissions.md` exist in contracts, guards enforce them, `<Can>` hides UI.
- [ ] Swagger lists every foundation endpoint. Health returns DB + Redis status.
- [ ] `pnpm check` green locally and in CI. e2e auth flow green.
- [ ] Docs: product, guidelines, implementation (foundation features), CLAUDE.md files, README, DESIGN.md.
- [ ] No hard-coded secrets, no `console.*`, no hex colors, no TODOs without an issue.
