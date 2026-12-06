---
doc: agent-workflow
kind: rules
copy-to: docs/guidelines/agent-workflow.md
applies-to: every AI agent session in the project (Claude Code)
read-when: starting any task that changes code or docs
---

# Agent Workflow

How an AI agent works in this project: what it reads, when it stops for a human, how it builds, and how
it reports. The human's time goes into **approving plans and reviewing results**, not into catching drift.

---

## 1. Start of every task

1. Read the root `CLAUDE.md` (auto-loaded) and the app's `CLAUDE.md` for the area you'll touch.
2. `git status` + current branch. On `main`? Create a branch first (`git-workflow.md` §1). Uncommitted
   changes that aren't yours? Ask before touching them.
3. **Classify the task** (§2) and follow its path.
4. Read the feature's `docs/implementation/<slug>/` docs and the guidelines the "Read when" table points to.
   Read the existing code in that feature before adding to it, and follow its patterns.

---

## 2. Task types

| Type | Examples | Path |
|---|---|---|
| **New feature** | a pillar from the business specs, a new module | `new:feature` → Plan → **STOP** → build (§3) |
| **Feature change** | new field, new rule, changed flow, new endpoint in an existing feature | update the Plan + Change log → **STOP** if behavior or scope changes → build |
| **Bug fix** | wrong behavior vs. the plan/specs | failing test → fix → `pnpm check` (no approval needed unless the fix changes intended behavior) |
| **Small change** | copy, styling within DESIGN.md, a refactor, a dependency bump | do it → `pnpm check` |
| **Design change** | new token, new component pattern | update `DESIGN.md` first → **STOP** → implement |
| **Question / investigation** | "why does X happen?", "how would we do Y?" | read and answer. Change nothing unless asked. |

When unsure between two types, take the one with the approval stop.

---

## 3. Feature path

### 3.1 Plan (no code yet)
1. `pnpm new:feature <slug> [--api] [--web]` (slug from the business specs pillar, kebab-case).
2. Fill `feature-plan.md` §1–6 from the business specs and `roles-permissions.md`:
   user stories with **testable** acceptance criteria, explicit out-of-scope, approach per layer, edge
   cases, steps, open questions.
3. Fill `database-schema.md` with the planned tables (if the feature owns data).
4. **Open questions you can't answer from the docs go in §6. Don't guess silently.** If an answer is
   needed to continue, ask. If it isn't, pick the most conservative option and write it as an assumption.

### 3.2 Approval checkpoint
Stop and show the human:
- a 5–10 line summary (goal, endpoints, pages, tables, permissions),
- the open questions and assumptions,
- the link to `feature-plan.md`.

Wait for an explicit approval. Then set **Status: Approved**. Feedback → update the plan → ask again.

### 3.3 Build
Work through §5 Steps **in order**, one step at a time. For each step:

```
write code (contract → api → web) → write/extend tests → run the relevant tests
→ update §7 As built / database-schema.md → tick the step → commit
```

- Set Status **In progress** at the first step.
- Commit at each finished step (Conventional Commit, scope = slug), after the relevant tests pass. Never
  commit a red state.
- Keep scope to the plan. Something new or missing? Add it to §6 or a follow-up list and mention it in the
  report. **Don't build it** unless it's needed for the plan to work (then it goes in the Change log).

### 3.4 Finish
1. `pnpm check` must pass. Fix the cause of every failure. Never weaken a check, a lint rule or a test to
   get green.
2. §7 As built complete, schema doc true, Status **Done**.
3. Report (§6).

---

## 4. When to stop and ask

Always stop for:
- approving a feature plan, a scope change, or a design (DESIGN.md) change;
- anything destructive or hard to undo: dropping/renaming tables or columns with data, deleting files you
  didn't create, rewriting git history, changing auth/permission rules, rotating secrets;
- adding a paid service, a new external integration, or replacing a core library;
- a conflict between the business specs and a guideline, or between two guidelines;
- the same failure after **two** honest fix attempts (explain what you tried).

Never stop for: following an approved plan, choices the guidelines already make, naming inside the
conventions, fixing lint/type/test failures your change caused.

---

## 5. Quality bar while building

- Follow the guideline for the thing you're touching. Copy the closest existing example in the codebase.
- Contract first. Types flow from `packages/contracts`. No duplicated hand-written types.
- Every endpoint has its permission decorator and tenant scope. Every screen has its four states.
- Tests prove the acceptance criteria. Each user story maps to at least one test.
- Small diffs. If a single step grows past a few hundred lines, split the step.
- Never leave placeholders (`TODO: implement`, empty handlers, fake data in real code paths).
- Don't "fix" unrelated code while you're there. Note it in the report instead.

---

## 6. Reporting

End every task with a short report:

```md
**Done:** <what now works, in user terms>
**Changed:** <areas/files at a high level>
**Docs updated:** feature-plan §7 (Endpoints, Pages), database-schema.md, .env.example …
**Checks:** pnpm check ✅ (or what failed and why)
**Not done / follow-ups:** <deferred items, assumptions made, open questions>
**Needs you:** <approvals, secrets to set on the VM, manual steps>
```

Be accurate: if something wasn't tested or a check was skipped, say so.

---

## 7. Claude Code setup (in the project)

### `.claude/settings.json`
```json
{
  "permissions": {
    "allow": [
      "Bash(pnpm check*)", "Bash(pnpm test*)", "Bash(pnpm lint*)", "Bash(pnpm typecheck*)",
      "Bash(pnpm --filter * test*)", "Bash(pnpm new:feature *)", "Bash(pnpm db:generate *)",
      "Bash(pnpm design:tokens)", "Bash(pnpm dlx shadcn@latest add *)", "Bash(git status*)", "Bash(git diff*)", "Bash(git log*)"
    ],
    "deny": ["Bash(git push --force*)", "Bash(git push -f*)", "Read(./**/.env)", "Read(./deploy/.env)"]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [{ "type": "command", "command": "node scripts/agent-post-edit.mjs" }]
      }
    ]
  }
}
```
- `agent-post-edit.mjs` reads the edited path from the hook input, lints that file, and checks structure +
  docs for its feature. Problems are printed back to the agent to fix right away (exit 2). Soft warnings
  about the edited file or its folder (past the working size, crowded folder, vague name) come back as
  context without blocking: look again, and split only the way `code-principles.md` §4 says.
- Personal overrides go in `.claude/settings.local.json` (git-ignored).

### `.claude/commands/` (project slash commands)
| Command | Does |
|---|---|
| `/feature <slug or pillar>` | runs §3.1 and stops at the approval checkpoint |
| `/build <slug>` | builds an **approved** plan (§3.3–3.4) |
| `/fix <description>` | bug path: reproduce with a failing test → fix → check |
| `/sync-docs <slug>` | compares code with feature-plan §7 and database-schema.md and fixes the docs |

Each command file is a short prompt that points to this doc's sections. It doesn't repeat them.

### Subagents
Use subagents for **reading** (searching the codebase, reviewing a diff against the guidelines, checking
docs drift). Keep writing in the main session so one agent owns the change.

---

## 8. Working from the business specs

- The specs say **what**. The guidelines say **how**. When the specs name a technology that contradicts
  the stack, ask (`tech-stack.md` §8).
- Build [v1] pillars only. [v2]/[later] items stay out unless the human moves them.
- Use the glossary terms in code, API, UI and docs.
- Product-level assumptions you make go into business-specs "Assumptions" (with the human's OK), not only
  into a feature plan.
