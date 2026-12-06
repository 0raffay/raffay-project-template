---
doc: tooling
kind: rules
copy-to: docs/guidelines/tooling.md
applies-to: whole repository
read-when: scaffolding the repo, changing lint/format/CI config, adding a repo script
---

# Tooling

Lint, format, type-check, hooks, repo scripts and CI. The point of all of it: **rules are checked by
machines, so reviews (human or agent) can focus on behavior.** One command answers "is this done?":
`pnpm check`.

---

## 1. TypeScript configs (`packages/tsconfig`)

| File | Extends | Key settings |
|---|---|---|
| `base.json` | | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `isolatedModules`, `skipLibCheck`, `target: ES2023` |
| `nest.json` | base | `module/moduleResolution: NodeNext`, `emitDecoratorMetadata`, `experimentalDecorators` |
| `react.json` | base | `module: ESNext`, `moduleResolution: Bundler`, `jsx: react-jsx`, `lib: DOM, DOM.Iterable, ES2023` |

Path alias in each app: `@/*` → `src/*`. No other aliases. Cross-package imports use the package name
(`@<project>/contracts`).

---

## 2. ESLint (`packages/eslint-config`, flat config)

| Config | Includes |
|---|---|
| `base.js` | `@eslint/js` recommended, `typescript-eslint` **strict-type-checked**, `eslint-plugin-import-x` (order, no cycles, no extraneous deps), `eslint-config-prettier` |
| `nest.js` | base + api limits and boundaries |
| `react.js` | base + `eslint-plugin-react`, `react-hooks`, `jsx-a11y`, `@tanstack/eslint-plugin-query`, `@tanstack/eslint-plugin-router`, web limits and boundaries |

### Rules every project gets

| Rule | Setting |
|---|---|
| `max-lines-per-function` | api 80 · web 110 (skip blank lines and comments) |
| `max-lines` | api 600 · web 450, the **hard ceiling** (skip blank lines and comments). Off for declarative files (below). The working size, api 400 · web 300, is a `check:structure` **warning**, not a lint error |
| `complexity` | api 15 · web 20 |
| `max-depth` | 4 |
| `max-params` | 4 |
| `no-nested-ternary` | error |
| `no-console` | error |
| `@typescript-eslint/no-explicit-any` | error |
| `@typescript-eslint/no-non-null-assertion` | error |
| `@typescript-eslint/no-floating-promises`, `no-misused-promises` | error |
| `@typescript-eslint/switch-exhaustiveness-check` | error |
| `@typescript-eslint/consistent-type-imports` | error |
| `import-x/no-default-export` | error (off for route files, config files and `*.config.*`) |
| `import-x/no-cycle` | error |
| `eslint-comments/require-description` | every disable needs `-- <reason>` |

### Boundary rules (`no-restricted-imports` / `no-restricted-syntax`)
- api: `process.env` outside `src/env.ts`. `features/*` importing another feature's non-service files.
  `providers`/`infrastructure`/`common` importing `features`.
- web: `import.meta.env` outside `src/env.ts`. `axios` outside `lib/api`. Inline query-key arrays.
  One feature importing another feature's internals. Raw colors, palette classes and arbitrary values in
  `className` (`design-implementation.md`).

Tests (`*.spec.ts`, `*.test.tsx`, `test/**`, `e2e/**`) relax the length limits and allow non-null
assertions. Nothing else is relaxed.

**Declarative files** have no `max-lines` (their length is data, not complexity): contract
`*.schemas.ts` / `*.enums.ts`, `*.constants.ts`, MSW `*.handlers.ts`, table column definitions
`*.columns.tsx`, mail templates (`providers/mail/templates/**`), migrations and generated `*.gen.ts`.
Function length and complexity still apply to them.

---

## 3. Formatting

**Prettier** owns formatting, and ESLint never argues with it.

```json
// .prettierrc
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 110,
  "semi": true,
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./apps/web/src/styles/globals.css",
  "tailwindFunctions": ["cn", "cva"]
}
```

`.editorconfig`: UTF-8, LF, 2 spaces, final newline, trim trailing whitespace.
`.gitattributes`: `* text=auto eol=lf` so Windows checkouts keep LF.

---

## 4. Git hooks

```jsonc
// package.json (root)
"lint-staged": {
  "*.{ts,tsx,js,mjs}": ["eslint --fix --max-warnings=0", "prettier --write"],
  "*.{json,md,yml,yaml,css}": ["prettier --write"],
  "DESIGN.md": ["node scripts/design-tokens.mjs --check"]
}
```

| Hook | Runs |
|---|---|
| `.husky/pre-commit` | `pnpm lint-staged` |
| `.husky/commit-msg` | `pnpm commitlint --edit "$1"` then `node scripts/check-docs-staged.mjs "$1"` (it reads the message for `[docs: none]`) |

`commitlint.config.mjs`: `@commitlint/config-conventional`, `scope-enum` = feature slugs (read from
`packages/contracts/src/*` folders) + fixed areas (`api`, `web`, `contracts`, `auth`, `deps`, `design`,
`deploy`, `ci`, `docs`). See `git-workflow.md`.

Hooks stay fast (< 10s). Type-checking and tests run in `pnpm check` and CI, not on every commit.

---

## 5. Repo scripts (`scripts/*.mjs`)

Plain Node ESM, no build step, no dependencies beyond the root dev deps. Each prints actionable errors
(file, rule, how to fix) and exits non-zero on failure.

| Script | Command | Does |
|---|---|---|
| `check-structure.mjs` | `pnpm check:structure` | folders and file suffixes match `backend-structure.md` / `frontend-structure.md` / `monorepo-structure.md`; feature slug exists in all four places; `components/ui/` holds only shadcn components (`shadcnComponents`). **Warnings** (never fail): a file past the working size (`softLimits.fileLines`), a crowded feature folder (`softLimits.folderFiles`), grab-bag names (`helpers`, `misc`, `part-2`…) |
| `check-docs.mjs` | `pnpm check:docs` | every feature has `feature-plan.md` + `database-schema.md`; §7 tables match the code (endpoints, jobs, env vars, pages, permissions) |
| `check-docs-staged.mjs` | commit-msg hook | staged feature/migration/env changes come with doc changes or `[docs: none]` |
| `new-feature.mjs` | `pnpm new:feature <slug> [--api] [--web] [--entity <name>] [--dry-run]` | scaffolds contracts, api, web and docs from `scripts/templates/` (feature code templates + the doc templates copied from the library); registers the module at the `// new-feature:imports` / `// new-feature:modules` markers in `app.module.ts` and exports from contracts `index.ts` |
| `design-tokens.mjs` | `pnpm design:tokens` (`--check` in lint-staged/CI) | `DESIGN.md` YAML → `apps/web/src/styles/theme.css` (colors, radius, shadows, `type-*` utilities) + `apps/web/src/lib/design-tokens.gen.ts` (motion, breakpoints, z-index); fails on missing tokens, light/dark mismatch or AA contrast failures. Needs the root dev dependency `yaml` |
| `agent-post-edit.mjs` | Claude Code hook | after an agent edits a file: lint that file, check structure and docs for its feature, print what's missing (blocking); soft-limit warnings for that file come back as non-blocking context |

`pnpm check` = `turbo lint typecheck test` + `check:structure` + `check:docs`. It's what CI runs and what
"done" means.

The scripts come from the library's `scripts/` folder: shared helpers in `scripts/lib/` (repo paths, markdown
tables, reading facts from the code) and the default rules in `scripts/lib/defaults.mjs`. Project-specific
exceptions go in `scripts/check.config.mjs` (start from `check.config.example.mjs`), each with a comment saying
why. Never edit the checks to make a project pass.

---

## 6. Editor (VS Code / Cursor)

Committed `.vscode/`:
- `extensions.json`: ESLint, Prettier, Tailwind CSS IntelliSense, Vitest, Playwright, EditorConfig,
  Docker, Pretty TypeScript Errors.
- `settings.json`: format on save with Prettier, `source.fixAll.eslint` on save,
  `typescript.tsdk` = workspace TS, Tailwind `classFunctions: ["cn", "cva"]`.

Personal editor settings stay out of git.

---

## 7. CI (GitHub Actions)

`.github/workflows/ci.yml` on every PR and push to `main`:

```yaml
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm turbo lint typecheck build
      - run: pnpm check:structure && pnpm check:docs
      - run: pnpm turbo test              # Testcontainers uses the runner's Docker
  e2e:
    needs: check
    if: github.base_ref == 'main' || github.ref == 'refs/heads/main'
    # docker compose up services → build → pnpm test:e2e → upload playwright-report on failure
```

- Turbo cache: GitHub Actions cache (or a remote cache if the team sets one up).
- Action versions: use the latest major at scaffold time.
- Deploy workflows: `09-deployment/`.

---

## 8. Dependency updates

**Renovate** (or Dependabot) weekly, grouped: `nestjs`, `tanstack`, `radix/shadcn`, `typescript-eslint`,
`vitest`, `playwright`, and "all patch updates". Major updates are separate PRs and need a passing
`pnpm check` plus a read of the changelog. `pnpm audit --prod` runs in CI weekly; high/critical issues are
fixed within a week.
