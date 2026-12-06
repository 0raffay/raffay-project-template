---
doc: shadcn-ui
kind: rules
copy-to: docs/guidelines/libraries/shadcn-ui.md
applies-to: apps/web
read-when: building any UI: picking a component, adding one, composing screens, tables, dialogs, toasts
---

# shadcn/ui

Our UI kit: Radix-based components copied into `src/components/ui/` and styled to **DESIGN.md**. Setup,
tokens and the banned-class list are in `design-implementation.md`. This guide is about **which component
to use for what** and the patterns we build on top.

## 1. Decisions

| Need | Use |
|---|---|
| Actions | `Button` (variants from DESIGN.md §11), `DropdownMenu` for overflow (`⋯`) actions |
| Form fields | `Field` parts + `Input`, `Textarea`, `Select` (≤ 10 fixed options), `Combobox` (= `Popover` + `Command`, for search/long lists), `Checkbox`, `RadioGroup`, `Switch` (instant settings only), `Calendar` in a `Popover` (dates) |
| Overlays | `Dialog` (focused task, ≤ 1 form), `AlertDialog` (destructive confirm), `Sheet` (side panel: details, filters, long forms), `Popover` (small inline editors), `Tooltip` (labels for icon buttons only) |
| Feedback | `sonner` toasts (results of actions), `Alert` (persistent page/form messages), `Skeleton` (loading), `Progress` (uploads/long jobs), `Badge` (status) |
| Navigation | `Sidebar` (app shell), `Tabs` (sections of one resource, synced to search params), `Breadcrumb`, `Pagination`, `Command` (command palette ⌘K) |
| Data display | `Table` + `@tanstack/react-table` (via our `DataTable`), `Card`, `Avatar`, `HoverCard`, `Chart` (Recharts) only when the specs need charts |
| Layout | `Separator`, `ScrollArea`, `Resizable` (only for split views like an inbox) |
| Icons | `lucide-react`, sizes from DESIGN.md (16 in dense UI, 20 default) |

## 2. Adding and changing components

> **Non-negotiable: files in `components/ui/` come only from the shadcn CLI.** Never write a shadcn
> component yourself: not from memory, not pasted from the shadcn website or docs, not "a simpler
> version". If `pnpm dlx shadcn@latest add` fails (no network, registry error, prompt you can't answer),
> **stop and ask**. Don't fall back to hand-writing it. Editing a component *after* the CLI added it
> (step 2) is expected. `pnpm check:structure` fails on a `components/ui/` file whose name isn't a shadcn
> component.

1. Check `components/ui/` first. Then the shadcn registry: `pnpm dlx shadcn@latest add <name>` (several at
   once: `add dialog sheet tabs`). Use the CLI's exact name. Let it install its npm dependencies and
   hooks (`use-mobile` goes to `hooks/`).
2. Review the generated file: adjust variants/sizes to DESIGN.md §11 with `cva`, tokens only.
3. Commit the component as **our code**. Updating later: `pnpm dlx shadcn@latest add <name> --diff` (or
   re-add on a branch and compare), then re-apply our variants. Never blind-overwrite.
4. A component that doesn't exist in shadcn: build it in `components/shared/` (never `components/ui/`)
   from Radix primitives / existing ui parts, following the same API style (compound parts, `className`
   passthrough, `asChild`).
5. shadcn shipped a component that the check doesn't know yet: add it with the CLI as usual, then add its
   name to `shadcnComponents` in `scripts/check.config.mjs`.

## 3. Patterns we build once (`components/shared/`)

| Component | What it standardizes |
|---|---|
| `PageHeader` | title, description, primary action, breadcrumbs (DESIGN.md page anatomy) |
| `DataTable` | TanStack Table + `Table`: columns, sorting/pagination bound to search params, row selection + bulk actions bar, row actions menu, loading rows, empty states |
| `EmptyState` | icon, title, text, action; variants "no data yet" vs "no results for filters" |
| `ErrorState` | message from `ApiError`, retry, request ID |
| `ConfirmDialog` | `AlertDialog` wrapper: title, consequence text, destructive button, pending state |
| `StatusBadge` | domain enum → badge variant + label, one map per enum |
| `FormSheet` / `FormDialog` | overlay + TanStack Form + footer actions, closes on success |
| `FileDropzone` | uploads with progress (`file-storage.md`) |
| `UserAvatar`, `Money`, `RelativeTime`, `PhoneNumber` | consistent display of common values (format via `lib/format.ts`) |

Use these instead of rebuilding per feature. A new cross-feature pattern goes here (and into DESIGN.md if
it's visual).

## 4. Composition

- **Compound components with context** (like shadcn's own `Dialog`): a feature widget exposes parts
  (`<LeadCard>`, `<LeadCard.Header>`, `<LeadCard.Actions>`) that read shared state from a context instead
  of prop drilling (`tech-stack.md` state rules).
- `asChild` to render a Radix trigger as our `Button` or a router `Link`: `<DropdownMenuItem asChild><Link …/></DropdownMenuItem>`.
- Class merging only with `cn()`. Components accept `className` and put it last.
- Controlled overlays (`open` + `onOpenChange`) when opening depends on data or the URL; otherwise use triggers.

## 5. Behaviour rules

- **Destructive actions** use `ConfirmDialog` naming the thing and the consequence ("Delete lead
  'Ali Raza'? This can't be undone."), or an undo toast for reversible actions (archive).
- **Toasts** for results of user actions (saved, sent, failed). Not for validation errors (inline) or
  page-level errors (error state). Short: what happened + optional action ("Undo", "View").
- **Tooltips** only label icon-only buttons or truncated text. Never put essential information or actions
  in a tooltip (not reachable on touch).
- **Dialogs**: one task, one primary action, `Esc` and the close button work, focus returns to the trigger.
  Long or multi-section forms → `Sheet` or a full page.
- **Tables**: numbers right-aligned (`text-end`), tabular numerals, sticky header for long lists, row click
  opens the detail only when there's no conflicting row action.
- **Responsive**: `Sidebar` collapses to a sheet below `md`; tables switch to card lists or horizontal
  scroll per DESIGN.md; dialogs become bottom sheets (`Drawer`) on mobile when the specs target phones.

## 6. Accessibility (keep what Radix gives)

- Every icon-only button has `aria-label` (and a tooltip). Every field has a label.
- Don't replace Radix triggers with `div`s, don't remove `DialogTitle` (use `sr-only` if hidden),
  don't stop focus trapping.
- Color is never the only signal (status badges have text; errors have text + icon).

## 7. Testing

Query by role and name: `getByRole('button', { name: 'Create lead' })`, `getByRole('dialog', { name: … })`.
Radix portals render into `document.body`, so use `screen`, not the container. Pointer events in jsdom:
use `user-event` (setup in `src/test/setup.ts` polyfills `hasPointerCapture`/`scrollIntoView` for Radix).

## 8. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Select/Dropdown won't open in tests | jsdom lacks pointer APIs Radix uses | polyfills in test setup |
| Dialog opens behind another overlay | custom z-index | use DESIGN.md z-index tokens only |
| Focus jumps to top after closing a dialog opened from a dropdown | trigger unmounted | open the dialog controlled, from state, after the menu closes |
| Combobox slow with many options | rendering thousands of items | server search with debounce, or virtualize |
| Component looks off-brand after `add` | default styles | adjust variants to DESIGN.md §11 before using it |
| `shadcn add` fails or hangs | network, registry or an interactive prompt | run it with `--yes`; still failing → stop and ask, never hand-write the file |
| `add` wants to overwrite a file we changed | component already exists | answer no; use `--diff` and port the changes (§2.3) |
