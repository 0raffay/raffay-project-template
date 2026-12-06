---
doc: project-readme
kind: template
copy-to: README.md
read-when: scaffolding (Phase 7 of the startup guide); updating setup, scripts, stack or roadmap. Delete this front matter block when copying.
---

<!--
The project README is for a developer (or agent) who just cloned the repo. It answers:
what is this, how do I run it, where are things, what's built and what's next.
Keep it accurate: setup and scripts are verified on a clean clone before every release.
Replace every <placeholder>. Delete these comments.
-->

# <Product name>

<One-paragraph summary from business-specs §1: what it is, who it's for, the main problem it solves.>

| | |
|---|---|
| **Status** | <In development · Beta · Live> |
| **Production** | <https://app.domain> |
| **Staging** | <https://staging.domain> |
| **API docs** | `/api/docs` (local and staging) |

---

## Features

<!-- The [v1] pillars from the business specs, in build order. Status matches each feature-plan.md. -->

| Feature | Slug | What it does | Status |
|---|---|---|---|
| Accounts & auth | `auth` | sign-up, sign-in (<methods>), email verification, 2FA | Done |
| Organizations & members | `organizations`, `members` | create org, invite, roles | Done |
| <Pillar> | `<slug>` | <one line> | <Draft · Approved · In progress · Done> |

Plans: `docs/implementation/<slug>/feature-plan.md`. Later releases: business specs ([v2], [later]).

---

## Tech stack

Monorepo (pnpm + Turborepo): `apps/api` NestJS · `apps/web` React + Vite · `packages/contracts` Zod.

| Layer | Choice |
|---|---|
| Backend | NestJS, PostgreSQL + <TypeORM \| Drizzle>, Redis + BullMQ, socket.io |
| Frontend | React, Vite, TanStack Router/Query/Form/Table, shadcn/ui, Tailwind CSS, motion |
| Contracts | Zod schemas shared by api and web; Swagger generated from them |
| Testing | Vitest, Supertest + Testcontainers, React Testing Library + MSW, Playwright |
| Infra | Docker, Docker Compose, Caddy on <VM provider> |

### Added for this project
<!-- Every library beyond the default stack: what + why (one line). Required by tech-stack.md §8. -->
| Package | Workspace | Why |
|---|---|---|
| <package> | <api \| web> | <reason> |

---

## Getting started

**Prerequisites:** Node <LTS major> (`nvm use`), `corepack enable`, Docker.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
docker compose up -d          # Postgres, Redis, Mailpit
pnpm db:migrate
pnpm db:seed                  # fictional demo data
pnpm dev
```

| What | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |
| Mailpit (all local email) | http://localhost:8025 |
| MinIO console (optional, `--profile storage-s3`) | http://localhost:9001 |

### Demo accounts (seed, local only)
All use the password in `SEED_USER_PASSWORD` (`apps/api/.env.example`).

| Email | Role |
|---|---|
| owner@example.com | <org owner role> |
| member@example.com | <member role> |
| admin@example.com | platform admin (2FA: dev code printed in the api log) |

---

## Scripts

| Command | Does |
|---|---|
| `pnpm dev` | api + web in watch mode |
| `pnpm check` | lint + typecheck + structure + docs + tests (**must pass before merging**) |
| `pnpm test` / `pnpm test:e2e` | unit, integration, component / Playwright |
| `pnpm new:feature <slug>` | scaffold a feature in contracts, api, web and docs |
| `pnpm db:generate <name>` / `db:migrate` / `db:revert` / `db:seed` | database |
| `pnpm design:tokens` | regenerate `theme.css` from `DESIGN.md` |
| `pnpm build` | production build of all packages |

---

## Project structure

```
apps/api            NestJS API            → docs/guidelines/backend-structure.md
apps/web            React app + marketing → docs/guidelines/frontend-structure.md
packages/contracts  shared Zod schemas    → docs/guidelines/api-contract.md
docs/product        business specs, roles & permissions
docs/guidelines     how we build (structure, API, auth, errors, testing, git, libraries…)
docs/implementation one folder per feature: feature-plan.md, database-schema.md
deploy/             production compose, Caddyfile, backups
DESIGN.md           design system · CLAUDE.md  agent rules
```

---

## Configuration

Each app validates its env at startup (`docs/guidelines/environment-config.md`). Feature-specific variables
are listed in each feature's `feature-plan.md` §7. Infrastructure variables:

| Variable | App | Purpose |
|---|---|---|
| `DATABASE_URL` | api | Postgres connection |
| `REDIS_URL` | api | Redis (queues, cache, socket adapter) |
| `WEB_URL`, `API_URL` | api | public URLs (CORS, links in emails) |
| `JWT_ACCESS_SECRET`, `APP_ENCRYPTION_KEY` | api | auth signing, encryption at rest |
| `SMTP_*`, `MAIL_FROM` | api | email |
| `STORAGE_DRIVER`, `S3_*` | api | file storage (`local` needs nothing) |
| `LOG_LEVEL`, `SENTRY_DSN` | api | logging, error tracking |
| `PROCESS_ROLE` | api | `all` / `api` / `worker` |
| `VITE_API_URL`, `VITE_APP_NAME`, `VITE_SENTRY_DSN` | web | client config (public) |

---

## Deployment

<Summary: which VM(s), how deploys run (tag `v*` → GitHub Actions → `deploy/`), where logs and backups are.>
Full runbook: `docs/guidelines/vm-deployment.md`.

---

## Working on this repo

- Read `CLAUDE.md` and `docs/guidelines/agent-workflow.md` (humans too: it's the workflow).
- New feature: `pnpm new:feature <slug>` → plan → approval → build → `pnpm check`.
- Branches, commits and releases: `docs/guidelines/git-workflow.md`. Changes: `CHANGELOG.md`.
