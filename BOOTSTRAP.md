---
doc: bootstrap
kind: rules
applies-to: an AI agent setting up a new project from this library
read-when: FIRST, whenever you're asked to set up / scaffold / start a project "using this library"
---

# BOOTSTRAP: setting up a project from this library

You were asked something like *"Use this library as reference to set up the app for this project
@business-specs.md"*. This file is your playbook. Follow the stages **in order** and **stop at every
checkpoint** (🛑) until the human approves. `02-startup/startup-guide.md` has the exact build steps;
this file says what to do around them and when to ask.

---

## 0. Ground rules

1. **The library is read-only.** You copy from it into the project. Never edit library files while setting
   up a project. If a guideline seems wrong, say so in your report.
2. **Precedence when things conflict:** the human's instructions in chat → `docs/product/business-specs.md`
   → `docs/product/roles-permissions.md` → this library. Mention every conflict you resolve.
3. **Don't guess silently.** Unknowns become questions (blocking) or written assumptions (non-blocking).
4. **Build only what's approved.** [v1] scope only; nothing from [v2]/[later].
5. **Small, verified steps.** Commit after each phase with Conventional Commits. `pnpm check` must pass
   before you call any phase done.
6. **Keep a progress log** in `docs/setup-progress.md` (stage, done, next, open questions, decisions with
   dates). It lets a new session continue where the last one stopped. Read it first if it exists.

---

## Stage 1 · Understand the product

**Read:** this file → `README.md` (library map) → `02-startup/tech-stack.md` → the business specs.

**Check the specs against `01-business/business-specs.template.md`.** For each section, note: present /
thin / missing. Missing essentials (users & roles, pillars with [v1] tags, core flows, main data) are
blocking questions.

**Decide (propose) the project-level choices** (each has a library default; propose the default unless the
specs say otherwise):

| Choice | Default |
|---|---|
| Product slug (repo, packages `@<slug>/…`) | kebab-case of the product name |
| ORM | TypeORM (Drizzle only if the specs ask) |
| Tenancy | multi-tenant organizations; single-business → one seeded org, switcher hidden |
| Sign-in methods (`AUTH_METHODS`) | from the specs; otherwise email + password and Google |
| Platform roles / admin | `platform_admin`, `platform_support` if the specs mention an internal team |
| Integrations (providers) | each one in the specs → a provider with a fake driver |
| Languages / RTL | from the specs' platform requirements |
| Realtime, notifications, charts | only if a [v1] flow needs them |
| Hosting | one VM per environment (staging + production) |

### 🛑 Checkpoint 1: product understanding
Send the human:
- a 5–10 line summary of the product in your words;
- the [v1] pillars you'll build, as a numbered list of feature slugs with one line each;
- the project choices table above, filled;
- blocking questions, then non-blocking assumptions.

Wait for answers. Write the answers into the specs (Open questions → resolved, Assumptions) with the human's
OK. Log it in `docs/setup-progress.md`.

---

## Stage 2 · Roles & permissions

If the human didn't provide `roles-permissions.md`, draft it from the specs using
`01-business/roles-permissions.template.md`: roles, scopes, the matrix per feature, sensitive actions,
platform roles.

### 🛑 Checkpoint 2: roles & permissions
Show the matrix (compact) and the sensitive actions. Wait for approval. (May be combined with
Checkpoint 1 when the specs already define roles clearly.)

---

## Stage 3 · Design system

Pick 1–2 references from `05-design/references/README.md` that fit the brand and customer. Write
`DESIGN.md` from `05-design/DESIGN.template.md` (follow its instruction block; both themes; app **and**
marketing).

### 🛑 Checkpoint 3: design
Show: the references chosen and why, the core palette (light + dark, with contrast results), the type
scale, radius/spacing feel, and a short description of the app shell and the landing page. Wait for
approval. Design changes after this go through DESIGN.md first.

*(Stages 3 and 4 can run in parallel: the API foundation doesn't depend on the design.)*

---

## Stage 4 · Foundation

Follow `02-startup/startup-guide.md` Phases 1–8 exactly (its Phase 5 is Stage 3 above, its Phase 9 is
Stage 5 below):

| Phase | What | Commit |
|---|---|---|
| 1 | repo skeleton, shared configs, hooks | `chore: scaffold monorepo` |
| 2 | contracts (primitives, errors, permissions) | `feat(contracts): …` |
| 3 | local services (compose) | `chore: add local services` |
| 4 | API foundation + foundation features + tests | `feat(api): …` (several) |
| 6 | web foundation + auth/app/marketing shells + tests | `feat(web): …` (several) |
| 7 | docs: product, guidelines (copy every library file with a `copy-to`), implementation docs for foundation features, CLAUDE.md files, README, CHANGELOG | `docs: …` |
| 8 | scripts (copy the library's `scripts/`; `02-startup/tooling.md` §5 is their spec), hooks, CI, Dockerfiles | `chore: …` |

**Copying library docs:** copy each file to its `copy-to` path. In the copy, delete the `copy-to` and
`kind` front-matter lines (keep `doc`, `applies-to`, `read-when`), replace `<project>` with the slug, and
remove library-only remarks (references to `0X-folder/…` paths become `docs/guidelines/<file>.md`).
Don't change the rules themselves. Templates (`kind: template`) are filled in, not copied as-is.

### 🛑 Checkpoint 4: foundation demo
Report (agent-workflow §6 format) with: how to run it (`pnpm dev` steps), what works (sign-up → verify via
Mailpit → onboarding → invite → roles → theme), `pnpm check` result, CI status, the foundation checklist
from the startup guide with every box ticked or explained. Wait for the human to try it.

---

## Stage 5 · Roadmap

Write the README **Features** table: every [v1] feature slug, one line, dependencies, build order
(dependencies first, then the core money flow, then the rest).

### 🛑 Checkpoint 5: roadmap
Wait for approval of the order.

---

## Stage 6 · Features (repeat per feature)

Follow `07-ai-agents/agent-workflow.md` §3 for each feature, in roadmap order:

```
pnpm new:feature <slug> → feature-plan.md §1–6 + database-schema.md
🛑 plan approval
build step by step (contract → api → web → tests → docs → commit)
pnpm check → As built §7 complete → Status: Done → report
```
Update `docs/setup-progress.md` and the README Features table after each feature.

---

## Stage 7 · First deploy (when the human asks)

Follow `09-deployment/vm-deployment.md`: server setup, staging deploy, backup + restore test, then the
go-live checklist. 🛑 Ask before every step that touches a real server, DNS, a paid service or production
data, and before the first production deploy.

---

## Checkpoint summary

| # | Before | You show | Human decides |
|---|---|---|---|
| 1 | anything is built | summary, [v1] features, project choices, questions | scope, choices, answers |
| 2 | permissions are coded | roles matrix, sensitive actions | who can do what |
| 3 | the web UI is built | references, palette, type, shell + landing description | the look |
| 4 | feature work starts | running foundation + report | foundation accepted |
| 5 | features are planned | ordered feature list | build order |
| per feature | its code is written | feature plan + schema | the plan |
| deploy | any real server / production action | the exact step | go / no-go |
