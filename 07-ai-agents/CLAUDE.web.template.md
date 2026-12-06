---
doc: claude-web
kind: template
copy-to: apps/web/CLAUDE.md
read-when: scaffolding (Phase 7 of the startup guide). Delete this front matter block when copying.
---

<!-- Loaded when the agent works in apps/web. Keep it under ~80 lines. Replace <placeholders>. -->

# apps/web

React + Vite + TanStack Router (file-based) + TanStack Query + TanStack Form + shadcn/ui + Tailwind v4.
App **and** marketing pages. Full rules: `docs/guidelines/frontend-structure.md`.

## Layout

```
src/routes/            thin route files: _marketing/, _auth/, _app/, _public/ (only render a page + loaders/search schema)
src/features/<slug>/   api/ (service, keys, api hooks, handlers), components/, context/, hooks/, pages/
src/components/ui/     shadcn components (generated; edit only to apply DESIGN.md)
src/components/shared/ cross-feature components   src/components/layout/  shells, sidebar, headers
src/lib/api/           axios client, ApiError, refresh, error-messages (ONLY place that imports axios)
src/env.ts             ONLY file that reads import.meta.env
```

## Data flow (fixed)

`route → page → hook (*.api.ts) → service (*.service.ts) → lib/api → API`
- Types from `@<project>/contracts`. Query keys only from `*.keys.ts`. Pages/components never call
  services directly.
- Server data lives in TanStack Query. Never copy it into `useState` or context.
- URL state (filters, pagination, tabs) lives in route search params, validated with the contract list
  query schema.
- Shared UI state: a feature-scoped context with compound components. No prop drilling past 2 levels.
- Mutations: invalidate or update the affected keys. Global `onError` toasts unless `meta.errorHandled`.

## UI

- Build from **DESIGN.md** + shadcn components. Read `DESIGN.md` before any UI work; component specs and
  voice live there.
- **Never:** hex/rgb colors, Tailwind palette classes (`bg-blue-500`), arbitrary values (`p-[13px]`),
  inline styles for design values, a hand-rolled control when a shadcn one exists.
- **shadcn components come only from the CLI:** `pnpm dlx shadcn@latest add <name>`. Never write or paste
  a file in `components/ui/` yourself. If the CLI fails, stop and ask. Edit the generated file afterwards
  to match DESIGN.md. Non-shadcn components go in `components/shared/`.
- Use semantic tokens (`bg-primary`, `text-muted-foreground`), `type-*` text utilities, logical properties
  (`ms-*`, `pe-*`). Details: `docs/guidelines/design-implementation.md`.
- Every data screen has loading (skeleton), empty, error (with retry) and success states.
- Accessibility: semantic elements, labelled inputs, visible focus, keyboard support.
- Animations with `motion` (`motion/react`), using DESIGN.md motion tokens, respecting reduced motion.
- Permission-gated UI uses `useCan()` / `<Can>`. The server still enforces everything.

## Forms

TanStack Form + the contract schema. Server `400 VALIDATION_FAILED` details map onto fields; `409/422` show
a form-level alert and keep the input. Guide: `docs/guidelines/libraries/tanstack-form.md`.

## Tests

- `*.test.tsx` next to the code: RTL + `user-event` + MSW handlers from `<slug>.handlers.ts`. Query by
  role/label. Test forms, states and permission-gated UI. No snapshots.
- Core flows: Playwright in `e2e/`.

## Limits

Component/function ≤ 110 lines, complexity ≤ 20, depth ≤ 4, no nested ternaries (errors). File: 300 lines
is a warning to look again, 450 the hard ceiling. When something is too big, split it like this
(`docs/guidelines/code-principles.md` §4 "How to split"): remove → reuse → extract inside the same file →
only then a new file with one clear job and a real name. No single-use files under ~40 lines, no
`helpers.ts`/`utils.ts`/`-part-2` files, no extra prop drilling.
