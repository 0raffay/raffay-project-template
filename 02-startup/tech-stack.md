---
doc: tech-stack
kind: rules            # rules = follow it | template = copy into project & fill | input = read for what to build
copy-to: docs/guidelines/tech-stack.md
applies-to: whole project
read-when: before scaffolding, and before adding any dependency
---

# Tech Stack

The default stack for every project built from this library. Use it unless the business specs
(`01-business/business-specs`) explicitly say otherwise.

> **Versions:** never copy version numbers from this file. At scaffold time, install the
> **latest stable** release of each package (Node: current **Active LTS**), then pin exact
> versions through `pnpm-lock.yaml`.

---

## 1. Overview

| Layer | Choice |
|---|---|
| Monorepo | **pnpm workspaces** + **Turborepo** |
| Runtime | **Node.js Active LTS**, pinned in `.nvmrc` and `package.json#engines` |
| Language | **TypeScript** (strict mode) everywhere |
| Backend | **NestJS** |
| Frontend | **React** with **Vite** |
| Database | **PostgreSQL** |
| ORM | **TypeORM** (default) · **Drizzle** only when the business specs ask for it |
| Validation / contracts | **Zod**: one schema shared by frontend and backend |
| API style | REST + **Swagger/OpenAPI** (always kept up to date) |
| Cache / queues | **Redis** + **BullMQ** |
| Deployment | **Docker** + Docker Compose on a VM |

---

## 2. Monorepo

| Concern | Choice | Notes |
|---|---|---|
| Package manager | `pnpm` | Pinned with the `packageManager` field in the root `package.json`; use Corepack |
| Task runner | `turbo` | Runs `build`, `dev`, `lint`, `typecheck` and `test` with caching |
| Shared TS config | `packages/tsconfig` | Base config that each app extends |
| Shared lint config | `packages/eslint-config` | |
| Shared contracts | `packages/contracts` | Zod schemas, inferred types, enums, API route constants |

Full layout: `03-architecture/monorepo-structure.md`.

---

## 3. Backend: `apps/api`

| Concern | Library | Guide |
|---|---|---|
| Framework | `@nestjs/core` (Express adapter) | `03-architecture/backend-structure.md` |
| Config | `@nestjs/config` (`registerAs` namespaces) + env validated with a Zod schema at startup | `02-startup/environment-config.md` |
| ORM (default) | `typeorm` + `@nestjs/typeorm` | `06-libraries/typeorm.md` |
| ORM (alternative) | `drizzle-orm` + `drizzle-kit` | `06-libraries/drizzle.md` |
| Migrations | ORM-native migrations, **never** `synchronize: true` outside throwaway tests | ORM guide |
| Validation | `nestjs-zod` (`createZodDto` + global `ZodValidationPipe`) using schemas from `packages/contracts` | `06-libraries/zod.md` |
| API docs | `@nestjs/swagger`, with DTOs generated from Zod schemas through `nestjs-zod` | `06-libraries/swagger.md` |
| Auth | `@nestjs/passport` + `passport-jwt` + `passport-google-oauth20`, `argon2` (passwords), `otplib` (TOTP 2FA), `providers/sms` for phone OTP | `03-architecture/auth-security.md` |
| Rate limiting | `@nestjs/throttler` | `03-architecture/auth-security.md` |
| Security headers | `helmet`, plus CORS limited to the known web origin | `03-architecture/auth-security.md` |
| Jobs / queues | `bullmq` + `@nestjs/bullmq` (Redis) | `06-libraries/bullmq.md` |
| Email | `nodemailer` + `@react-email/components` templates; **Mailpit** locally | `06-libraries/email.md` |
| WebSockets | `@nestjs/websockets` + `socket.io`, with the Redis adapter when running more than one instance | `06-libraries/websockets.md` |
| File storage | `StorageService` with `local` and `s3` drivers (`@aws-sdk/client-s3`, which works with S3 and MinIO) | `06-libraries/file-storage.md` |
| Logging | `nestjs-pino` (JSON in prod, pretty output in dev) | `03-architecture/error-handling-logging.md` |
| Error tracking | `@sentry/nestjs` + `@sentry/react` (optional, on when a DSN is set; Sentry or self-hosted GlitchTip) | `03-architecture/error-handling-logging.md` |
| Health checks | `@nestjs/terminus` (`/api/health`: database, Redis) | `09-deployment/vm-deployment.md` |
| Scheduling | `@nestjs/schedule` for simple crons; BullMQ repeatable jobs for anything that must survive restarts | `06-libraries/bullmq.md` |

### Auth model (decided)
- **Access token:** a short-lived JWT (about 15 min), returned in the response body and kept **in memory** on the frontend.
- **Refresh token:** long-lived and opaque, sent as an **httpOnly, Secure, SameSite=Lax cookie**.
  Rotated on every refresh. Stored **hashed** in the database, so it can be revoked (logout, logout from all devices, a password change).
- Reuse of an already-rotated refresh token revokes that user's whole token family.
- Sign-in methods: email + password, Google, phone OTP, magic link (each can be switched off). Hard email verification. 2FA required for platform roles.
- Roles and permissions come from `01-business/roles-permissions` and are enforced with NestJS guards.
- Full mechanism: `03-architecture/auth-security.md`.

### File storage rule (decided)
- `STORAGE_DRIVER=local` (the default in development) writes to `./storage` on disk. No S3 or MinIO needed.
- `STORAGE_DRIVER=s3` works with AWS S3, or with MinIO through `S3_ENDPOINT`.
- App code only ever calls `StorageService`. It never imports the AWS SDK directly.

---

## 4. Frontend: `apps/web`

| Concern | Library | Guide |
|---|---|---|
| Build tool | `vite` + `@vitejs/plugin-react` | `03-architecture/frontend-structure.md` |
| Routing | `@tanstack/react-router` (file-based routes, type-safe) | `06-libraries/tanstack-router.md` |
| Server state | `@tanstack/react-query`, which holds **all** server data | `06-libraries/tanstack-query.md` |
| HTTP client | `axios`: one configured instance with auth and refresh interceptors | `06-libraries/axios.md` |
| Forms | `@tanstack/react-form` + Zod schemas from `packages/contracts` | `06-libraries/tanstack-form.md` |
| UI components | `shadcn/ui` (Radix primitives) | `06-libraries/shadcn-ui.md` |
| Styling | `tailwindcss` | `DESIGN.md` (from `05-design/DESIGN.template.md`) |
| Animation | `motion` (formerly Framer Motion, imported from `motion/react`) | `06-libraries/motion.md` |
| Icons | `lucide-react` | `DESIGN.md` (from `05-design/DESIGN.template.md`) |
| Toasts | `sonner` (through shadcn) | `06-libraries/shadcn-ui.md` |
| Realtime | `socket.io-client` | `06-libraries/websockets.md` |
| Tables | `@tanstack/react-table` (behind the shared `DataTable`) | `06-libraries/shadcn-ui.md` |
| Charts | `recharts` through the shadcn `Chart` component (only when the specs need charts) | `06-libraries/shadcn-ui.md` |
| Dates | `date-fns` | |

### State rules (decided)
1. **Server data lives in TanStack Query.** It is never copied into `useState` or context.
2. **URL state** (filters, pagination, tabs) lives in the router's search params.
3. **Shared UI state** uses **React context with compound components**, the same pattern shadcn uses
   (`<Dialog>` → `<DialogTrigger>` / `<DialogContent>`). This is the default way to avoid prop drilling.
4. **Do not pass props more than 2 levels down.** Past that, use a context provider scoped to the feature.
5. Add a global store (Zustand) only when state is truly app-wide, client-only and updated often.
   This should be rare.

---

## 5. Testing

The fastest setup that still gives real confidence. One test runner everywhere.

| Level | Tool | What it covers |
|---|---|---|
| Unit | **Vitest** (`unplugin-swc` in the api, so NestJS decorators work) | Pure logic: services, utils, Zod schemas, hooks |
| API integration | **Vitest + Supertest** against a **real Postgres** in a **Testcontainers** container | Each endpoint: auth, validation, database effects. **Most backend tests go here.** |
| Component | **Vitest + React Testing Library** (`jsdom`) | Forms, interactive components |
| End to end | **Playwright** | A few critical user flows (sign-up, login, the main business flow) |
| API mocking (web) | **MSW** | Component tests that need API responses |

Turbo runs all of them: `pnpm test` (unit, integration, component) and `pnpm test:e2e`.
Full rules: `04-code-principles/testing-strategy.md`.

---

## 6. Tooling

| Concern | Choice |
|---|---|
| Lint | ESLint (flat config) + `typescript-eslint` + `eslint-plugin-react-hooks` |
| Format | Prettier + `prettier-plugin-tailwindcss` |
| Git hooks | `husky` + `lint-staged` |
| Commits | Conventional Commits, enforced by `commitlint` |
| CI | GitHub Actions: install, lint, typecheck, test, build |

Details: `02-startup/tooling.md`.

---

## 7. Infrastructure

| Concern | Choice |
|---|---|
| Containers | A multi-stage `Dockerfile` per app (`apps/api`, `apps/web`) |
| Local dev services | `docker-compose.dev.yml`: Postgres, Redis, Mailpit (and MinIO, optional) |
| Production | `docker-compose.prod.yml` on a VM: web (Caddy: static SPA + reverse proxy + TLS), api, worker (optional), Postgres, Redis, backup |
| Reverse proxy / TLS | **Caddy** (automatic HTTPS) |

Details: `09-deployment/`.

---

## 8. Adding or changing dependencies

- **Prefer what's listed here.** Don't add a second library for something this stack already covers
  (for example, no second form library, HTTP client or date library).
- The AI **may add** a library for a need not covered here, without asking. Requirements:
  - it is actively maintained, widely used and typed;
  - it is installed in the **narrowest** workspace that needs it (`pnpm --filter <app> add …`);
  - it is listed in the project's `README.md` under **Tech Stack**, with one line on why it was added.
- **Never replace** a core choice (NestJS, React, Vite, Postgres, TypeORM/Drizzle, TanStack Query,
  shadcn/Tailwind, Zod, axios) unless the user asks.
