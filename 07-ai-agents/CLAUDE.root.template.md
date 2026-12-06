---
doc: claude-root
kind: template
copy-to: CLAUDE.md
read-when: scaffolding (Phase 7 of the startup guide). Delete this front matter block when copying.
---

<!--
Keep this file SHORT (under ~120 lines). It is loaded into every agent session, so every line costs
context. Put rules here only if they apply to almost every task; everything else lives in
docs/guidelines/ and is read when needed (the "Read when" table).
Replace every <placeholder>. Delete these comments.
-->

# <Product name>

<One or two sentences: what the product is and who it's for, from business-specs §1.>

Monorepo: `apps/api` (NestJS + PostgreSQL/<TypeORM|Drizzle> + Redis/BullMQ), `apps/web` (React + Vite +
TanStack Router/Query/Form + shadcn/ui + Tailwind), `packages/contracts` (Zod schemas shared by both).
`apps/api/CLAUDE.md` and `apps/web/CLAUDE.md` add app-specific rules.

## Commands

| Command | Does |
|---|---|
| `docker compose up -d` | Postgres, Redis, Mailpit (http://localhost:8025) |
| `pnpm dev` | api (http://localhost:3000/api, Swagger /api/docs) + web (http://localhost:5173) |
| `pnpm check` | lint + typecheck + structure + docs + tests. **Must pass before you say "done".** |
| `pnpm test` / `pnpm test:e2e` | Vitest (unit, integration, component) / Playwright |
| `pnpm --filter @<project>/api test -- <name>` | run one test file while working |
| `pnpm new:feature <slug>` | scaffold a feature in contracts, api, web and docs. Never create feature folders by hand. |
| `pnpm db:generate <name>` / `pnpm db:migrate` | create / apply a migration |
| `pnpm design:tokens` | regenerate `theme.css` after editing `DESIGN.md` |

## How we work

1. **Read before you write:** the feature's `docs/implementation/<slug>/feature-plan.md` and
   `database-schema.md`, and the guideline for what you're touching (table below).
2. **New feature or scope change:** write/update the Plan in `feature-plan.md`, then **stop and ask for
   approval** before writing code. Process: `docs/guidelines/agent-workflow.md`.
3. **Contract first:** request/response changes start in `packages/contracts`, then api, then web, in the
   same commit.
4. **Docs in the same change:** endpoints, jobs, events, env vars, pages, permissions → feature-plan §7;
   tables/columns → `database-schema.md`. `docs/guidelines/docs-system.md` §3 lists every case.
5. **Tests ship with the code** (`docs/guidelines/testing-strategy.md`). Bug fix = failing test first.
6. Finish with `pnpm check` green, then report what changed, which docs you updated, and anything not done.

## Non-negotiables

- Follow the folder structure and file suffixes exactly. `pnpm check:structure` enforces them.
- Every API endpoint has `@RequirePermission(...)`, `@Public()` or `@NoOrg()`. Every tenant query is scoped.
- No `any`, no `console.*`, no `process.env`/`import.meta.env` outside `src/env.ts`, no disabled lint rules
  without `-- reason`, no TODO without an issue.
- No hex colors, palette classes or arbitrary Tailwind values. Use DESIGN.md tokens and shadcn components.
- No secrets in code, logs or `VITE_*` vars. No real customer data anywhere (seeds, tests, docs).
- Don't add a library the stack already covers. New libraries go in README → Tech Stack with a reason.
- Never edit an applied migration. Create a new one.
- Git: work on a branch, Conventional Commits, never skip hooks, never push or open a PR unless asked,
  never merge.

## Read when

| When you're… | Read |
|---|---|
| building or changing a feature | `docs/implementation/<slug>/`, `docs/guidelines/agent-workflow.md` |
| unsure where a file goes | `docs/guidelines/monorepo-structure.md` |
| writing backend code | `apps/api/CLAUDE.md`, `docs/guidelines/backend-structure.md` |
| writing frontend code | `apps/web/CLAUDE.md`, `docs/guidelines/frontend-structure.md` |
| adding or changing an endpoint | `docs/guidelines/api-contract.md` |
| touching auth, roles, tenants, secrets | `docs/guidelines/auth-security.md`, `docs/product/roles-permissions.md` |
| throwing/handling errors, logging | `docs/guidelines/error-handling-logging.md` |
| building UI | `DESIGN.md`, `docs/guidelines/design-implementation.md` |
| using a library (ORM, BullMQ, email, forms…) | `docs/guidelines/libraries/<library>.md` |
| adding an env var | `docs/guidelines/environment-config.md` |
| writing tests | `docs/guidelines/testing-strategy.md` |
| committing, branching | `docs/guidelines/git-workflow.md` |
| doing a common task (add endpoint, page, job…) | `docs/guidelines/task-recipes.md` |
| wondering what the product should do | `docs/product/business-specs.md` |

## Glossary

<!-- The 5–15 most important terms from business-specs "Glossary". Use these words in code, API and UI. -->
| Term | Meaning |
|---|---|
| <Term> | <meaning> |
