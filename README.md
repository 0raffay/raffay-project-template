# Project Guideline Library

A reusable set of rules, templates and guides for building full-stack products the same way every time:
**NestJS + React (Vite) monorepo, PostgreSQL, Redis/BullMQ, Zod contracts, shadcn/ui, Docker on a VM,
built with Claude Code.**

Point an AI agent at this library together with a business specs doc, and it sets up a running, tested,
documented foundation, then builds features one approved plan at a time.

---

## How to use it

### Start a new project
1. Write the product's business specs from [`01-business/business-specs.template.md`](01-business/business-specs.template.md)
   (optionally also [`roles-permissions.template.md`](01-business/roles-permissions.template.md)).
2. Open an empty folder in Claude Code with this library available (cloned next to it, or added as an
   extra directory) and prompt:

   > Use the guideline library at `<path>` as reference to set up the app for this project
   > @business-specs.md. Start with BOOTSTRAP.md.

3. The agent follows [`BOOTSTRAP.md`](BOOTSTRAP.md) and stops for your approval at each checkpoint:
   product understanding → roles → design → foundation demo → roadmap → each feature plan.

### Work on an existing project
Projects carry their own copies of the rules in `docs/guidelines/` plus `CLAUDE.md`, so day-to-day work
doesn't need the library. Use the library to **update** a project's guidelines when the library improves
(diff the library file against `docs/guidelines/<file>.md` and port the changes).

### Change the library
- Edit the rule here, in one place, then port it to projects that need it.
- Keep docs consistent with each other: when a decision changes, grep for it and update every doc that
  mentions it in the same commit.
- New library guide: start from [`06-libraries/_library-guide.template.md`](06-libraries/_library-guide.template.md).

---

## What's inside

**Kinds:** `rules` = follow it (copied into projects) · `template` = copy and fill in · `input` = read to know
what to build · `code` = scripts. Each file's front matter says its `kind`, where it's copied (`copy-to`) and when to read it
(`read-when`).

| Path | Kind | What it's for |
|---|---|---|
| [`BOOTSTRAP.md`](BOOTSTRAP.md) | rules | **Start here (agents).** Setup playbook with approval checkpoints |
| **01-business** | | |
| [`business-specs.template.md`](01-business/business-specs.template.md) | template | The product: customer, problems, pillars ([v1]/[v2]/[later]), flows, data, brand |
| [`roles-permissions.template.md`](01-business/roles-permissions.template.md) | template | Roles, scopes, permission matrix, platform roles, audit |
| **02-startup** | | |
| [`tech-stack.md`](02-startup/tech-stack.md) | rules | The default stack and how to add dependencies |
| [`startup-guide.md`](02-startup/startup-guide.md) | rules | Empty folder → running foundation, phase by phase |
| [`environment-config.md`](02-startup/environment-config.md) | rules | Env validation, config namespaces, variable catalog, secrets |
| [`tooling.md`](02-startup/tooling.md) | rules | TS/ESLint/Prettier configs, hooks, repo scripts, CI |
| **03-architecture** | | |
| [`monorepo-structure.md`](03-architecture/monorepo-structure.md) | rules | Repo layout, packages, turbo tasks, naming, features in 4 places |
| [`backend-structure.md`](03-architecture/backend-structure.md) | rules | API folders, layering, responsibilities, limits |
| [`frontend-structure.md`](03-architecture/frontend-structure.md) | rules | Web folders, data flow, state rules, routes, limits |
| [`api-contract.md`](03-architecture/api-contract.md) | rules | REST conventions, formats, pagination, errors, the endpoint recipe |
| [`auth-security.md`](03-architecture/auth-security.md) | rules | Sign-in methods, tokens, guards, tenant isolation, secrets |
| [`error-handling-logging.md`](03-architecture/error-handling-logging.md) | rules | Error classes, filter, logging, error tracking, web errors |
| **04-code-principles** | | |
| [`code-principles.md`](04-code-principles/code-principles.md) | rules | How code is written: naming, TS, functions, backend/frontend principles |
| [`testing-strategy.md`](04-code-principles/testing-strategy.md) | rules | Test levels, required cases per endpoint, infrastructure |
| [`git-workflow.md`](04-code-principles/git-workflow.md) | rules | Branches, Conventional Commits, PRs, releases |
| **05-design** | | |
| [`DESIGN.template.md`](05-design/DESIGN.template.md) | template | The project's design system (tokens + specs, app and marketing) |
| [`design-implementation.md`](05-design/design-implementation.md) | rules | DESIGN.md → Tailwind v4 + shadcn, banned classes, theming |
| [`references/`](05-design/references/README.md) | input | 10 brand references for direction (normalized + raw sources) |
| **06-libraries** | | One guide per library: our decisions, patterns, rules, gotchas |
| | rules | [typeorm](06-libraries/typeorm.md) · [drizzle](06-libraries/drizzle.md) · [zod](06-libraries/zod.md) · [swagger](06-libraries/swagger.md) · [bullmq](06-libraries/bullmq.md) · [email](06-libraries/email.md) · [websockets](06-libraries/websockets.md) · [file-storage](06-libraries/file-storage.md) · [axios](06-libraries/axios.md) · [tanstack-query](06-libraries/tanstack-query.md) · [tanstack-router](06-libraries/tanstack-router.md) · [tanstack-form](06-libraries/tanstack-form.md) · [shadcn-ui](06-libraries/shadcn-ui.md) · [motion](06-libraries/motion.md) |
| **07-ai-agents** | | |
| [`CLAUDE.root/api/web.template.md`](07-ai-agents/CLAUDE.root.template.md) | template | The project's `CLAUDE.md` files (short; point to guidelines) |
| [`agent-workflow.md`](07-ai-agents/agent-workflow.md) | rules | Task types, plan → approve → build, when to ask, reporting, Claude Code setup |
| [`task-recipes.md`](07-ai-agents/task-recipes.md) | rules | Step lists for 20 common tasks |
| **08-docs** | | |
| [`docs-system.md`](08-docs/docs-system.md) | rules | Project docs layout, when docs must change, enforcement |
| [`feature-plan.template.md`](08-docs/feature-plan.template.md) | template | Per-feature plan + living "As built" |
| [`database-schema.template.md`](08-docs/database-schema.template.md) | template | Per-feature tables, columns, indexes, migrations |
| [`project-README.template.md`](08-docs/project-README.template.md) | template | The project's README |
| [`CHANGELOG.template.md`](08-docs/CHANGELOG.template.md) | template | The project's changelog |
| **09-deployment** | | |
| [`docker.md`](09-deployment/docker.md) | rules | Images, Caddyfile, compose files (local + production) |
| [`vm-deployment.md`](09-deployment/vm-deployment.md) | rules | Server setup, deploy/rollback, backups, monitoring, runbook |
| **scripts/** | code | Copied into every project: `check-structure`, `check-docs`, `check-docs-staged` (commit hook), `new-feature` + `templates/`, `design-tokens`, `agent-post-edit` (Claude Code hook), shared `lib/`. Spec: `02-startup/tooling.md` §5 |
| **tools/** | code | Library maintenance only: `pnpm check:references` validates every design reference (tokens + AA contrast) |

---

## The defaults in one screen

| Area | Default |
|---|---|
| Repo | pnpm + Turborepo: `apps/api`, `apps/web`, `packages/contracts` |
| Backend | NestJS, PostgreSQL + TypeORM (Drizzle on request), Redis + BullMQ, socket.io, nodemailer + React Email |
| Frontend | React + Vite, TanStack Router/Query/Form/Table, shadcn/ui + Tailwind v4, motion, axios |
| Contracts | Zod schemas → API validation + serialization, web types + forms, Swagger |
| Auth | email+password, Google, phone OTP, magic link (toggleable); 15-min JWT in memory + rotating refresh cookie; orgs + roles + scopes |
| Quality | strict TS, lint limits, `pnpm check` (lint, types, structure, docs, tests) before "done" |
| Tests | most at the API integration level (real Postgres), RTL + MSW, a few Playwright flows |
| Docs | feature-plan (approved before code, "As built" kept true) + database-schema per feature |
| Deploy | Docker images from CI → one VM per environment, Caddy, nightly tested backups |
| Agents | Claude Code: CLAUDE.md files, approval checkpoints, post-edit hook, slash commands |
