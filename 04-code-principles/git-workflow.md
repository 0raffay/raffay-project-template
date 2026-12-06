---
doc: git-workflow
kind: rules
copy-to: docs/guidelines/git-workflow.md
applies-to: whole repository
read-when: branching, committing, opening a PR, releasing
---

# Git Workflow

**Trunk-based** with short-lived branches. `main` is always green and deployable. Every change reaches
`main` through a pull request that passes CI.

---

## 1. Branches

| Branch | Purpose | Lives |
|---|---|---|
| `main` | the trunk, always deployable, auto-deploys to **staging** (if there is one) | forever, protected |
| `feat/<slug>-<short-desc>` | a feature or part of one | days, not weeks |
| `fix/<slug>-<short-desc>` | a bug fix | hours/days |
| `chore/…`, `docs/…`, `refactor/…`, `test/…` | everything else | short |
| `hotfix/<short-desc>` | urgent production fix, branched from the latest release tag if `main` has moved on | hours |

- `<slug>` is the feature slug (`feat/leads-bulk-assign`), so branches, folders and docs line up.
- Branch from the latest `main`. Rebase on `main` to stay current (no merge commits from `main` into a branch).
- Big features land in **several small PRs** behind a feature flag or an unlinked route, not as one huge
  branch. A PR over ~600 changed lines (excluding generated files and lockfile) should be split.

**`main` protection:** PR required, CI required, linear history, no force-push, no direct pushes (people or
agents).

---

## 2. Commits: Conventional Commits

```
<type>(<scope>): <summary>

[body: why, not what]

[footer: BREAKING CHANGE: … | Closes #123 | [docs: none]]
```

| Type | Use for |
|---|---|
| `feat` | a user-visible feature or behavior |
| `fix` | a bug fix |
| `refactor` | code change with no behavior change |
| `perf` | performance |
| `test` | tests only |
| `docs` | docs only |
| `style` | formatting only |
| `build` | dependencies, Docker, build config |
| `ci` | CI workflows |
| `chore` | anything else (scripts, tooling) |

- **Scope** = the feature slug (`leads`, `bookings`) or an area (`api`, `web`, `contracts`, `auth`, `deps`,
  `design`, `deploy`).
- **Summary:** imperative, lowercase, no period, ≤ 72 chars: `feat(leads): add bulk assign`.
- One logical change per commit. Code + its tests + its docs + its contract change go **together**.
- `[docs: none]` in the message only when a change in a feature folder truly needs no doc update (pure
  refactor, test-only). See `docs-system.md`.
- Enforced by `commitlint` (`@commitlint/config-conventional` + the scope list) in the `commit-msg` hook.

### Hooks (husky)
| Hook | Runs |
|---|---|
| `pre-commit` | `lint-staged` (ESLint `--fix` + Prettier on staged files) |
| `commit-msg` | `commitlint`, then `check-docs-staged` (staged code changes need staged doc changes or `[docs: none]`) |

**Never skip hooks** (`--no-verify`). If a hook fails, fix the cause.

---

## 3. Pull requests

- Title = a Conventional Commit summary (it becomes the squash commit message).
- Template (`.github/pull_request_template.md`):
  ```md
  ## What & why
  ## Feature plan
  docs/implementation/<slug>/feature-plan.md (link) — or "n/a"
  ## How to test
  ## Screenshots (UI changes)
  ## Checklist
  - [ ] `pnpm check` passes
  - [ ] Tests added/updated
  - [ ] Contracts, Swagger, feature-plan §7, database-schema.md updated
  - [ ] Migrations are reversible and safe for existing data
  - [ ] No secrets, no new env var without .env.example + docs
  ```
- **Merge = squash merge.** Delete the branch after merging.
- **Review:** at least one approval when the team has more than one person. Agent-written PRs are always
  reviewed by a human before merge.
- A PR that adds a migration says so in the title or description and is reviewed for data safety (locks on
  big tables, backfills, reversibility).

---

## 4. Releases & versions

- **Semantic versioning** with git tags: `v1.4.0`. Tags are made from `main`.
- Commit types decide the bump: `feat` → minor, `fix`/`perf` → patch, `BREAKING CHANGE` → major (pre-1.0:
  minor).
- `CHANGELOG.md` is drafted from commits at release time with `pnpm release:notes` (git-cliff), rewritten in user-facing wording and
  reviewed by a person. Template: `08-docs/CHANGELOG.template.md`.
- Pushing a tag `v*` runs the production deploy workflow (`09-deployment/`). The git SHA is baked in as
  `APP_VERSION` (logs, error tracking).
- **Hotfix:** branch `hotfix/*` from the release tag → PR → tag `vX.Y.Z+1` → deploy → the same fix is merged
  into `main` (cherry-pick or the same PR if `main` hasn't moved).

---

## 5. What never goes into git

- `.env` files, keys, certificates, tokens, real customer data, database dumps.
- Build output (`dist/`, `.turbo/`, `coverage/`, `playwright-report/`), local storage (`storage/`),
  `node_modules/`.
- Large binaries. Images used by the app go in `apps/web/public/` only if small. Otherwise use storage.

A committed secret is **revoked and rotated immediately**. Removing it from history is not enough.

---

## 6. AI agents and git

- Agents work on a branch, never on `main`.
- Agents commit only at the checkpoints in `07-ai-agents/agent-workflow.md` (or when the user asks), with
  Conventional Commit messages, and only after `pnpm check` passes.
- Agents **never**: push to `main`, force-push, rewrite published history, skip hooks, amend commits they
  didn't create, delete branches they didn't create, or commit files that may hold secrets.
- Agents push and open PRs only when the user asks. They never merge their own PRs.
