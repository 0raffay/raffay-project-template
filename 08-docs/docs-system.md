---
doc: docs-system
kind: rules
copy-to: docs/guidelines/docs-system.md
applies-to: docs/, and every change to behavior
read-when: starting a feature, changing behavior, or finishing any task
---

# Docs System

The project's docs are part of the code. **A change isn't done until the docs that describe it are
true.** `pnpm check:docs`, the commit hook and the Claude Code post-edit hook enforce this.

---

## 1. The docs folder

```
docs/
├── product/                     WHAT we build (inputs; humans own these)
│   ├── business-specs.md
│   └── roles-permissions.md
├── guidelines/                  HOW we build (copied from the guideline library; change rarely)
│   ├── monorepo-structure.md, backend-structure.md, frontend-structure.md, api-contract.md,
│   ├── auth-security.md, error-handling-logging.md, code-principles.md, testing-strategy.md,
│   ├── git-workflow.md, design-implementation.md, docs-system.md, environment-config.md, tooling.md,
│   ├── agent-workflow.md, task-recipes.md, libraries/*.md …
└── implementation/              WHAT EXISTS: one folder per feature
    └── <feature-slug>/
        ├── feature-plan.md      REQUIRED for every feature
        ├── database-schema.md   REQUIRED when the feature owns tables
        └── <extra>.md           OPTIONAL: only for things that need it (an integration's quirks, AI prompts…)
```

Root files that are also docs: `README.md`, `DESIGN.md`, `CLAUDE.md` (+ `apps/*/CLAUDE.md`).

---

## 2. Per-feature docs

The `<feature-slug>` is the same slug used in `packages/contracts/src/`, `apps/api/src/features/`
and `apps/web/src/features/`. `pnpm new:feature <slug>` creates the folder from the templates in
the guideline library (`08-docs/feature-plan.template.md`, `08-docs/database-schema.template.md`).

### feature-plan.md: two parts
| Part | Written | Purpose |
|---|---|---|
| **Plan** (§1–§6) | **before** coding, approved by a human | Goal, user stories with acceptance criteria, scope / out of scope, approach, step checklist, open questions |
| **As built** (§7) | kept true **in the same commit** as the code | One-line tables: endpoints, background jobs, realtime events, env vars, pages, emails, permissions |

The plan part is a record: when scope changes, edit it and add a dated line to its **Change log**. Don't
silently rewrite history. The As-built part is living: it always describes the current code.

### database-schema.md
Living. Every table the feature owns: purpose, every column (type, null, default, notes), indexes,
constraints, relations, and the migrations that created or changed it. Written **before** the
migration during planning, then kept true.

### Not separate files
- **Endpoint details** (request/response shapes, errors) → Swagger (`/api/docs`), generated from contracts.
  The As-built table lists only `METHOD /path · role · one-line purpose`.
- **Screen details** → the code under `features/<slug>/pages`. As built lists only `route · page · purpose`.

---

## 3. When docs must change

| You changed… | Update in the same commit |
|---|---|
| A table, column, index or relation (entity or migration) | `database-schema.md` |
| An endpoint (added, removed, path, method, role) | feature-plan §7 Endpoints |
| A BullMQ job, cron or timer | feature-plan §7 Jobs |
| A WebSocket event | feature-plan §7 Realtime |
| An env var | feature-plan §7 Env vars **and** the app's `.env.example` |
| A page or route | feature-plan §7 Pages |
| An email or notification | feature-plan §7 Emails & notifications |
| User-visible behavior or scope | feature-plan Plan section + Change log |
| A permission rule | feature-plan §7 Permissions **and** `docs/product/roles-permissions.md` |
| Something design-level (token, component spec) | `DESIGN.md` (before the code) |
| A new library | `README.md` → Tech Stack (one line: what + why) |
| Setup or scripts | `README.md` |

**Read the feature's docs before editing its code.**

---

## 4. Feature lifecycle

```
1. pnpm new:feature <slug>          scaffolds code folders + docs/implementation/<slug>/
2. Write feature-plan.md (Plan)      + planned database-schema.md, from business specs
3. ── STOP: human approves the plan ──
4. Build in small steps              tick the checklist; keep As built + schema true as you go
5. pnpm check                        lint, typecheck, structure, docs, tests: must pass
6. Status → Done                     final message lists the docs updated
```

Feature `Status` values (in the plan header): `Draft` → `Approved` → `In progress` → `Done`
(→ `Changed` when a done feature gets new scope; then back to `In progress`).

---

## 5. Enforcement

### `pnpm check:docs` (`scripts/check-docs.mjs`)
Fails when:
- a feature folder exists in `apps/api/src/features` or `apps/web/src/features` without
  `docs/implementation/<slug>/feature-plan.md`;
- a feature has entities but no `database-schema.md`;
- an entity's table or column name (`@Entity('…')`, `@Column`) is missing from `database-schema.md`, or the doc
  lists a table or column that no longer exists;
- a controller route (`@Get/@Post/@Patch/@Put/@Delete` + controller path) is missing from §7 Endpoints,
  or §7 lists a route that doesn't exist;
- a `@Processor` queue/job name is missing from §7 Jobs;
- a key in `apps/*/src/env.ts` is missing from the matching `.env.example` or from any feature's
  §7 Env vars (infrastructure vars are listed in `README.md` instead);
- a route file under `apps/web/src/routes/_app|_public` is missing from some feature's §7 Pages;
- `feature-plan.md` still contains `<placeholder>` text while its Status is `Approved` or later.

### Commit hook (husky `commit-msg` + `scripts/check-docs-staged.mjs`)
Refuses a commit that changes files inside `features/<slug>/` (either app), `migrations/` or `env.ts`
without also staging a file in the matching `docs/implementation/<slug>/` (or `.env.example`). If the
change really needs no doc update (pure refactor, test-only), include `[docs: none]` in the commit
message, and only when that's true.

### Claude Code hook (`scripts/agent-post-edit.mjs`, PostToolUse on Edit/Write)
After the agent edits a file in a feature folder: lints that file and warns when the feature's docs look
stale (same checks as above, scoped to the feature).

**If a check fails, fix the doc, not the check.**

---

## 6. Writing style
- Plain language. Short sentences. Tables over paragraphs for facts.
- Use the glossary terms from `business-specs.md`.
- Describe behavior and intent, not code line by line.
- Never paste secrets, real customer data, or long code blocks. Link to the file instead.
