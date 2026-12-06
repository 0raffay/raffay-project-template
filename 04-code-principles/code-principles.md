---
doc: code-principles
kind: rules
copy-to: docs/guidelines/code-principles.md
applies-to: whole repository
read-when: writing or reviewing any code
---

# Code Principles

How code is written in every project built from this library. The structure docs (`03-architecture/`) say
**where** code goes. This doc says **how** to write it. Lint enforces the measurable parts. The rest is
checked in review, by people and agents.

> **The test for every change:** a new teammate (or agent) reads it once and knows what it does, where its
> data comes from, and what breaks if it's wrong.

---

## 1. Core principles

1. **Clear over clever.** Plain loops, named steps, early returns. No one-liners that need decoding.
2. **One way to do each thing.** Follow the existing pattern in the codebase, even if you'd do it differently.
   To change a pattern, change it everywhere (or not at all) and update the guideline.
3. **Small, focused units.** A function does one thing, a component renders one concern, a service owns
   one feature. Split when a name needs "and".
4. **Make wrong states impossible.** Use types, enums and schemas so bad data can't be built, instead of
   checking for it everywhere.
5. **Validate at the edges, trust inside.** Input is parsed once (Zod at the API boundary, the form, env).
   After that, code trusts its types: no defensive `?.` chains on data that can't be missing.
6. **Fail loudly.** No silent fallbacks, no swallowed errors (`error-handling-logging.md`).
7. **No speculative code.** Build what the feature plan asks for. No "might need it later" options,
   abstractions or unused params. Three similar copies come before one abstraction.
8. **Delete freely.** Dead code, unused exports, commented-out blocks and stale TODOs are removed, not kept
   "just in case". Git remembers.
9. **Leave it consistent.** A change that adds an endpoint, page, env var or table also updates the
   contract, the docs and the tests in the same commit.

---

## 2. Naming

File and folder casing is in `monorepo-structure.md` §5. Here: what the names **say**.

| Thing | Rule | ✅ | ❌ |
|---|---|---|---|
| Variables | the noun it holds, full words | `activeMembers`, `retryCount` | `data`, `arr`, `tmp`, `am` |
| Booleans | `is` / `has` / `can` / `should` + state | `isLoading`, `hasPaid`, `canEdit` | `loading`, `flag`, `paid` |
| Functions | verb + object | `findOpenSlots`, `sendReminder` | `slots`, `handle`, `process` |
| Event handlers (web) | `handle` + event, props `on` + event | `handleSubmit`, `onAssign` | `click`, `doIt` |
| Collections | plural | `leads`, `slotIds` | `leadList`, `leadArr` |
| Maps / lookups | `<value>By<Key>` | `leadsById`, `priceByPlan` | `leadMap` |
| Units | include the unit | `timeoutMs`, `amountMinor`, `sizeBytes` | `timeout`, `amount` |
| Dates | `<event>At` (timestamp), `<event>On` (date only) | `createdAt`, `dueOn` | `date`, `created` |
| Async functions | no `Async` suffix; the type says it | `getLead()` | `getLeadAsync()` |
| Hooks | `use` + what it returns | `useLeads`, `useCan` | `useData`, `useHelper` |

- **Same concept, same word, everywhere:** the term from the business specs glossary is used in the DB, API,
  UI code and copy. If the specs say "booking", it's never "appointment" in one place and "reservation" in
  another.
- No abbreviations except well-known ones (`id`, `url`, `api`, `db`, `dto`, `ms`).
- Avoid vague names: `utils`, `helpers`, `manager`, `common`, `misc`, `data`, `info`, `item` (unless it
  really is a generic list item).

---

## 3. TypeScript

- `strict: true`, plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
- **No `any`.** Use `unknown` and narrow it. No `as` casts except right after a runtime check, or in tests.
  No `!` non-null assertions.
- **Types come from contracts.** API shapes are `z.infer` types from `@<project>/contracts`. Never write a
  duplicate interface by hand.
- `type` by default. `interface` only for class contracts or when extending a library type.
- **Union literals over enums:** `as const` arrays + `z.enum` (see `api-contract.md` §6). No TS `enum`.
- Discriminated unions for states with different data
  (`{ status: 'paid'; paidAt } | { status: 'pending' }`), not a bag of optional fields.
- Exhaustive `switch` over unions with a `never` check in the `default`.
- Functions with more than 2 params of the same type, or any boolean param, take an **options object**:
  `sendInvite({ email, role, resend: true })`, not `sendInvite(email, role, true)`.
- Exported functions have explicit return types. Internal ones may infer.
- Named exports only. No default exports (except where a tool requires one, like route files or config).

---

## 4. Functions & control flow

- **Early returns** for guards. The happy path stays at the lowest indent.
- No nested ternaries. No ternaries for side effects. Use `if` or a lookup object.
- **Lookup objects over long `if/switch` chains** for value mapping:
  `const LABEL_BY_STAGE: Record<LeadStage, string> = { … }`.
- Pure functions where possible: input → output, no hidden reads of time, env or globals. Pass `now` in
  when logic depends on the current time (it makes tests easy).
- No mutation of arguments. Return new objects/arrays.
- `async/await`, never `.then()` chains in app code (the `service.ts` `.then(r => r.data)` one-liner is the
  exception). Run independent awaits together with `Promise.all`.
- No floating promises (lint: `no-floating-promises`). Fire-and-forget work goes to a queue, not an
  un-awaited call.
- Magic numbers and strings get a named constant (`MAX_BULK_IDS = 100`), next to where they're used, or in a
  `.constants.ts` file when shared.

### Limits (lint-enforced)

| | api | web |
|---|---|---|
| Function length | 80 lines | 110 lines |
| Cyclomatic complexity | 15 | 20 |
| Nesting depth | 4 | 4 |
| Parameters | 4 | 4 |
| File length: working size (warning) | 400 lines | 300 lines |
| File length: hard ceiling (error) | 600 lines | 450 lines |

Function length and complexity are hard limits: long functions really are harder to read. File length is
softer, because a long file is often fine: past the working size `check:structure` warns (look at the file
again), past the ceiling lint fails. Declarative files (schemas, constants, column definitions, MSW
handlers, mail templates) have no file limit (`tooling.md` §2).

Split instead of raising a limit. **Never disable a lint rule to get green.** If a rule is truly wrong for a
line, `// eslint-disable-next-line <rule> -- <reason>` is the only accepted form, and review must agree.

### How to split (more files is not the goal)

A limit tells you a unit is doing too much. It doesn't tell you where to cut, and a bad split (a pile of
tiny single-use files) is worse than a long file. Before you create a file, go down this list:

1. **Remove first.** Duplication, dead code, over-general options, defensive code for impossible states.
2. **Reuse what exists.** `components/shared/`, `components/ui/`, an existing hook, `lib/`, `common/`,
   another service method.
3. **Extract inside the file.** A helper function or a small sub-component below the main export, in the
   same file. This fixes function length without adding files.
4. **Only then a new file**, and only for a unit that has **one clear responsibility and a name that says
   it** (`lead-status-select.tsx`, `use-lead-filters.ts`, `pricing.ts`), not where it was cut from.

Rules:
- Split by **responsibility**, never by line count. Never `lead-form-part-2.tsx`, `lead-form-bottom.tsx`.
- **No single-use files under ~40 lines.** Keep them in the file that uses them.
- **No grab-bag files**: no `helpers.ts`, `misc.ts`, `utils.ts` inside a web feature. A function lives in
  the file of the thing it serves, or in a module named for what it does. (`*.utils.ts` in the api is for
  `common/` and providers, one topic per file.)
- **Don't add prop drilling to split.** If a cut needs 6 props passed through, cut elsewhere or use the
  feature's compound-component context.
- A **crowded feature** (more than ~12 files in one folder, or a service near the ceiling) is a feature that
  does too much: propose splitting it into two features (two slugs) in the plan, don't add more files.

---

## 5. Comments & docs in code

- Code says **what**. Comments say **why**: a business rule, a workaround, a non-obvious constraint.
  `// Meta rejects templates sent outside the 24h window, so we fall back to an approved template.`
- No comments that repeat the code. No commented-out code. No changelog or author comments.
- `TODO` only with a reason and owner/issue: `// TODO(#142): remove once billing v2 ships`.
- JSDoc on exported functions in `packages/contracts` and on `common/` utilities, where the name alone
  isn't enough. Swagger decorators are the docs for endpoints.

---

## 6. Backend (NestJS) principles

- Thin controllers, all logic in the feature's service (`backend-structure.md` §4).
- **Every query is tenant-scoped** through `scoped(access)` (`auth-security.md` §6). No exceptions.
- **No N+1 queries.** Load relations with joins or `IN (...)` batches. Lists select only the columns the
  response needs.
- Writes that touch more than one table run in **one transaction**. Side effects that leave the system
  (emails, messages, webhooks) are queued **after** commit, never sent inside the transaction.
- Jobs are **idempotent**: running one twice must not double-charge, double-send or double-insert.
- Every list is paginated. Unbounded queries (`find()` with no limit) are a bug.
- Index every foreign key and every column used in a frequent `WHERE`/`ORDER BY`. Note it in
  `database-schema.md`.
- Time: store UTC, use `date-fns`/`date-fns-tz` for org-timezone logic. Never `new Date()` string parsing
  of user input.
- Money: integer minor units only. No floats for money, ever.

## 7. Frontend (React) principles

- Function components + hooks. No class components.
- **Components render, hooks think.** Data fetching, derived state and handlers with logic live in hooks
  (`features/<slug>/hooks/` or the `*.api.ts` hooks). Components stay mostly JSX.
- **No server data in `useState` or context.** TanStack Query owns it (`tech-stack.md` §4 State rules).
- **Derive, don't sync.** If a value can be computed from props/state/query data, compute it during render.
  `useEffect` that sets state from other state is a bug.
- `useEffect` only to sync with something outside React (subscriptions, sockets, DOM APIs). Never for data
  fetching or for reacting to user events (do that in the handler).
- No prop drilling past 2 levels. Use a scoped context with compound components (`<LeadCard>`,
  `<LeadCard.Header>`), like shadcn does.
- Keys are stable IDs, never array indexes for lists that change.
- `useMemo` / `useCallback` only for a measured problem or a referential-identity need (context values,
  effect deps). Not by default.
- **UI from the design system only:** shadcn components and DESIGN.md tokens. No hex colors, no arbitrary
  Tailwind values, no hand-rolled replacements for existing components (`design-implementation.md`).
- **Accessibility is part of done:** semantic elements (`button`, not a clickable `div`), labels on every
  input, visible focus, keyboard support, `alt` text. Radix/shadcn give most of this; don't break it.
- Every data screen handles **loading, empty, error and success** states (DESIGN.md §11).
- User-facing text: no hard-coded copy scattered in logic. Keep strings in the component JSX or a feature
  `*.constants.ts`, so they're easy to find and translate later.

---

## 8. Security basics (every change)

Full rules: `auth-security.md`. The ones that apply to every line:
- Never trust the client: permission and tenant checks happen on the server, always.
- No secrets in code, logs, URLs or the frontend bundle. `VITE_*` vars are public.
- No raw SQL built with string concatenation. Use parameters.
- No `dangerouslySetInnerHTML` without sanitizing (DOMPurify).
- Uploads: check type and size on the server.

## 9. Performance (defaults, not micro-tuning)

- Paginate lists, index queries, avoid N+1 (§6).
- Lazy-load routes (TanStack Router does it per route file) and heavy libraries (charts, editors).
- Images: right size, `loading="lazy"` below the fold, modern formats via the storage pipeline.
- Measure before optimizing anything else.

---

## 10. Dependencies

Follow `tech-stack.md` §8: use what the stack already has, install in the narrowest workspace, list new
libraries in the project README with a reason. Never copy code from a library into the repo to "avoid
the dependency" without saying why.

---

## 11. Definition of done (for any change)

- [ ] `pnpm check` passes (lint, typecheck, structure, docs, tests).
- [ ] Tests added or updated for the behavior changed (`testing-strategy.md`).
- [ ] Contracts, Swagger, `feature-plan.md` §7 and `database-schema.md` match the code.
- [ ] No new `any`, `console.*`, disabled lint rules, TODOs without an issue, or commented-out code.
- [ ] Loading/empty/error states and accessibility checked for UI changes.
- [ ] Commit message follows Conventional Commits (`git-workflow.md`).
