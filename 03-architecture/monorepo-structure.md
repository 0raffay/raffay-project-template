---
doc: monorepo-structure
kind: rules
copy-to: docs/guidelines/monorepo-structure.md
applies-to: whole repository
read-when: scaffolding the repo, adding a package, or wondering where a file goes
---

# Monorepo Structure

A pnpm workspaces + Turborepo monorepo with **two apps** (`web`, `api`) and **shared packages**.
Everything below is the required layout. Don't invent new top-level folders. `pnpm check:structure`
fails the build when the layout drifts.

> `<project>` = the product slug from the business specs (kebab-case). Package names use the scope `@<project>/`.

---

## 1. Root layout

```
<project>/
├── apps/
│   ├── web/                 React + Vite + TanStack Router + shadcn/ui: app AND marketing pages
│   └── api/                 NestJS + PostgreSQL (TypeORM) + Redis/BullMQ
├── packages/
│   ├── contracts/           Zod schemas + inferred types + enums + route constants (frontend ⇄ backend)
│   ├── tsconfig/            shared tsconfig bases (base, nest, react)
│   └── eslint-config/       shared ESLint flat configs (base, nest, react) incl. size/complexity limits
├── docs/
│   ├── product/             business-specs.md, roles-permissions.md (inputs, from 01-business)
│   ├── guidelines/          rules copied from the guideline library (this file lives here)
│   └── implementation/      one folder per feature: feature-plan.md, database-schema.md (see docs-system.md)
├── scripts/                 repo tooling (.mjs): checks, scaffolders, generators, agent hooks
├── deploy/                  production: docker-compose.prod.yml, Caddyfile, backup/ (image), scripts/ (deploy, rollback, restore), SERVER.md
├── .github/                 workflows (ci.yml, deploy.yml), PR template
├── .claude/                 settings.json (hooks), commands/, skills/
├── .husky/                  pre-commit, commit-msg
├── docker-compose.yml       local services: Postgres, Redis, Mailpit (+ MinIO optional)
├── CLAUDE.md                root agent rules (apps/web and apps/api have their own CLAUDE.md)
├── DESIGN.md                design system (from 05-design/DESIGN.template.md)
├── README.md                project overview, setup, scripts, tech stack
├── package.json             root scripts only (no app dependencies)
├── pnpm-workspace.yaml      apps/*, packages/*
├── turbo.json
├── .nvmrc                   Node Active LTS
├── .editorconfig, .gitattributes, .gitignore, .prettierrc, .prettierignore
├── .vscode/                 recommended extensions + workspace settings
├── commitlint.config.mjs
└── cliff.toml               changelog generation config (git-cliff)
```

Not allowed at the root: app source code, extra `src/` folders, loose config for a single app (it
goes in that app), `.env` files (each app has its own `.env` + `.env.example`).

---

## 2. Packages

| Package | Name | Built with | Consumed by | Contains |
|---|---|---|---|---|
| `packages/contracts` | `@<project>/contracts` | `tsup` → `dist/` (ESM + CJS + `.d.ts`) | web, api | Zod schemas, `z.infer` types, enums, route path constants, pagination/error shapes |
| `packages/tsconfig` | `@<project>/tsconfig` | none (JSON) | all | `base.json`, `nest.json`, `react.json` |
| `packages/eslint-config` | `@<project>/eslint-config` | none (JS) | all | `base.js`, `nest.js`, `react.js` |

### contracts layout
```
packages/contracts/src/
├── index.ts                 re-exports everything
├── common/
│   ├── pagination.schema.ts paginationQuerySchema, paginatedResponse(schema)
│   ├── api-error.schema.ts  the single error response shape
│   ├── error-codes.ts       every API error code (enum), shared by api + web
│   └── primitives.ts        id, email, phone, money, dateString…
├── auth/
│   └── permissions.ts       PERMISSIONS, ROLE_PERMISSIONS (role → permission → scope), from docs/product/roles-permissions.md
└── <feature-slug>/
    ├── <feature-slug>.schemas.ts   create/update/query/response schemas
    ├── <feature-slug>.enums.ts     status enums etc. (as const objects + z.enum)
    ├── <feature-slug>.routes.ts    API path constants used by both web services and api controllers
    └── <feature-slug>.events.ts    (optional) realtime event payload schemas
```

Rules:
- **contracts has no runtime dependencies except `zod`.** No Nest, React, axios or TypeORM imports.
- Every request body, query string and response that crosses the wire has a schema here. The API
  turns it into a DTO (`createZodDto`). The web uses it for forms and response types.
- Feature folders in contracts use the **same slug** as the feature folders in both apps.

### When to add a new package
Only when code must be shared by both apps (or by future apps) **and** doesn't belong in
`contracts`. Examples: `packages/ui` (if a second frontend app appears), `packages/emails` (if email
templates are rendered outside the api). Never create a package for code only one app uses.

---

## 3. Dependency rules

```
apps/web  ──►  @<project>/contracts
apps/api  ──►  @<project>/contracts
apps/web  ✕──  apps/api            (never import across apps)
packages  ✕──  apps/*              (packages never import apps)
```

- Install dependencies in the **narrowest** workspace: `pnpm --filter @<project>/api add <pkg>`.
- Root `package.json` holds only repo tooling (turbo, husky, lint-staged, commitlint, prettier).
- Internal packages are referenced with `"workspace:*"`.

---

## 4. Turborepo tasks

`turbo.json` defines:

| Task | dependsOn | Cached | Notes |
|---|---|---|---|
| `build` | `^build` | yes (`dist/**`) | contracts builds first |
| `dev` | `^build` | no, persistent | runs `tsup --watch` for contracts alongside apps |
| `lint` | `^build` | yes | |
| `typecheck` | `^build` | yes | `tsc --noEmit` |
| `test` | `^build` | yes | Vitest unit + integration + component |
| `test:e2e` | `build` | no | Playwright (web) / API e2e |

### Root scripts (`package.json`)

| Script | Does |
|---|---|
| `pnpm dev` | `docker compose up -d` check + `turbo dev` |
| `pnpm build` | `turbo build` |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | turbo tasks |
| `pnpm check` | lint + typecheck + `check:structure` + `check:docs` + test. **Must pass before "done".** |
| `pnpm check:structure` | `node scripts/check-structure.mjs` |
| `pnpm check:docs` | `node scripts/check-docs.mjs` |
| `pnpm new:feature <slug>` | scaffolds a feature in contracts, api, web and docs (see §6) |
| `pnpm design:tokens` | regenerates `apps/web/src/styles/theme.css` from `DESIGN.md` |
| `pnpm db:migrate` / `db:generate <name>` / `db:revert` | proxies to the api's ORM scripts |
| `pnpm db:seed` | seeds local data (fictional only) |
| `pnpm release:notes` | draft changelog entries from commits since the last tag (`git-cliff`, `cliff.toml`) |

---

## 5. Naming

| Thing | Convention | Example |
|---|---|---|
| Folders | kebab-case | `lead-inbox/` |
| Files | kebab-case + role suffix | `leads.service.ts`, `lead-card.tsx`, `use-theme.ts` |
| Feature slug | kebab-case, plural noun for resources | `leads`, `bookings`, `brand-profile` |
| Packages | `@<project>/<name>` | `@kairo/contracts` |
| Env vars | `SCREAMING_SNAKE_CASE`, prefixed by area | `DB_HOST`, `REDIS_URL`, `S3_BUCKET`, `VITE_API_URL` |
| DB tables | snake_case, plural | `booking_slots` |
| DB columns | snake_case | `created_at`, `organization_id` |
| API routes | kebab-case, plural resources | `/api/v1/booking-slots/:id` |
| TS types / classes | PascalCase | `CreateLeadDto`, `LeadStatus` |
| Functions / variables | camelCase | `findOpenSlots` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_UPLOAD_SIZE` |

The allowed role suffixes for each app are listed in `backend-structure.md` and `frontend-structure.md`.

---

## 6. Features across the monorepo

One business feature = **one slug**, used in four places:

```
packages/contracts/src/<slug>/
apps/api/src/features/<slug>/
apps/web/src/features/<slug>/
docs/implementation/<slug>/
```

`pnpm new:feature <slug> [--api] [--web]` creates all of them from templates (default: both apps).
**Never create feature folders by hand.** A feature may exist in only one app (for example a backend-only
`webhooks` feature). Contracts and docs are still created.

---

## 7. Environment files

| File | Committed | Purpose |
|---|---|---|
| `apps/api/.env.example` | yes | every api variable, with safe local defaults and a comment per variable |
| `apps/web/.env.example` | yes | every `VITE_*` variable |
| `apps/*/.env` | **never** | local values (copied from `.example`) |
| `apps/api/.env.test` | yes | test settings (fakes only, no real secrets) |
| `deploy/.env.production.example` | yes | production variable list without values |
| `deploy/.env` (on the VM only) | **never** | staging/production values, `chmod 600` |

Each app validates its env with a Zod schema at startup and crashes with a clear message when a
variable is missing. Details: `02-startup/environment-config.md`.
