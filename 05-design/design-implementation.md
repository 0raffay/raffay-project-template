---
doc: design-implementation
kind: rules
copy-to: docs/guidelines/design-implementation.md
applies-to: apps/web
read-when: creating the project's DESIGN.md, setting up styling, or building any UI
---

# Design Implementation

How the project's `DESIGN.md` becomes code. `DESIGN.md` is written in neutral design language. This file
maps it onto **Tailwind CSS v4 + shadcn/ui**.

> **One-way flow:** `DESIGN.md` → `theme.css` → Tailwind utilities → components.
> Components never contain a value that doesn't come from `DESIGN.md`.

---

## 1. Creating the project's DESIGN.md

1. Copy `05-design/DESIGN.template.md` to the project root as `DESIGN.md`.
2. Read the inputs listed in the template's instruction block (the business specs persona, principles,
   platform requirements, and "Brand and look").
3. Pick 1–2 files from `05-design/references/` whose personality matches the brand (see
   `references/README.md`). Use them for **direction only**.
4. Fill in every token and section, then delete the instruction comment.
5. Run `pnpm design:tokens` (§3) and check that both themes look right on the sample pages.

The core color token names **are** shadcn's CSS variable names. That's deliberate: DESIGN.md never says
"shadcn", but its tokens map 1:1 onto it.

---

## 2. File locations (apps/web)

```
apps/web/src/styles/
├── theme.css        GENERATED from DESIGN.md: :root + .dark variables. Never edit by hand.
├── tailwind.css     @import "tailwindcss"; @theme inline mapping; @custom-variant dark; type utilities
└── index.css        imports the above, plus base layer (body, focus, selection, scrollbars)
```

---

## 3. Token generation

`scripts/design-tokens.mjs` (run with `pnpm design:tokens`):
- parses the YAML front matter of `DESIGN.md`;
- checks that every `colors.light` key has a `colors.dark` key, and the other way round;
- writes `apps/web/src/styles/theme.css`;
- fails if a required core token is missing or a value isn't a valid color.

It also writes `apps/web/src/lib/design-tokens.gen.ts` (motion, breakpoints, z-index for TS code). lint-staged runs
`pnpm design:tokens --check` when `DESIGN.md` is committed and fails if the generated files are out of date; the
Claude Code post-edit hook regenerates them whenever an agent edits `DESIGN.md`.

### Generated output shape

```css
/* theme.css: GENERATED from DESIGN.md. Do not edit. */
:root {
  --background: #ffffff;
  --foreground: #0a0a0a;
  /* …every colors.light token… */
  --radius: 8px;                     /* radius.base */
  --shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  /* …shadows.light… */
}
.dark {
  --background: #0b0b0c;
  /* …every colors.dark token, shadows.dark… */
}
```

### Tailwind mapping (`tailwind.css`, written once, extended when tokens are added)

```css
@import "tailwindcss";
@import "./theme.css";
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  /* colors: one line per token, including extension tokens */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  /* … */

  /* radius: derived from DESIGN.md radius scale */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;

  /* fonts */
  --font-sans: "<Sans>", ui-sans-serif, system-ui, sans-serif;
  --font-heading: "<Heading>", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "<Mono>", ui-monospace, monospace;

  /* shadows, motion */
  --shadow-xs: var(--shadow-xs);
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-enter: cubic-bezier(0, 0, 0.2, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
}
```

### Type scale utilities

Every `typography.scale` token becomes a `type-<token>` utility (mobile-first, switching to the desktop
size at `md`). The generator writes these too:

```css
@utility type-h1 {
  font-family: var(--font-heading);
  font-size: 24px;              /* mobile */
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
  @media (width >= 48rem) { font-size: 30px; }  /* desktop */
}
```

Usage: `<h1 className="type-h1">`. Don't combine a `type-*` utility with `text-[size]`, `font-[weight]`
or `leading-*` overrides.

---

## 4. Rules for components

### Allowed
- Token utilities: `bg-background`, `text-muted-foreground`, `border-border`, `ring-ring`,
  `bg-primary/10` (opacity modifiers on tokens are fine), `rounded-lg`, `shadow-md`, `type-body`.
- Tailwind's spacing scale (`p-4`, `gap-6`), because it matches the 4px unit.
- Layout utilities (flex, grid, sizes, positions).

### Banned (lint-enforced)
| Banned | Instead |
|---|---|
| Hex/rgb/hsl/oklch literals in `.ts`/`.tsx` | a token |
| Tailwind palette colors (`bg-blue-500`, `text-gray-600`) | a token (`bg-primary`, `text-muted-foreground`) |
| Arbitrary values for colors, font sizes, radii or shadows (`bg-[#…]`, `text-[13px]`, `rounded-[10px]`) | a token, or add one to DESIGN.md |
| `style={{ color: … }}` | a utility |
| `left-*`, `right-*`, `ml-*`, `mr-*`, `pl-*`, `pr-*`, `text-left`, `text-right` | `start-*`, `end-*`, `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end` |
| Hand-built controls when a shadcn component exists | the shadcn component |
| Hand-written or pasted files in `components/ui/` | `pnpm dlx shadcn@latest add <name>` (check:structure) |

Exceptions: charts may read `var(--chart-n)` in config objects, and the generator and theme files are excluded.

### shadcn/ui
- `components.json`: `style: "new-york"`, `cssVariables: true`, `baseColor: "neutral"`, aliases pointing
  at `src/components/ui`, `src/lib/utils`, `src/hooks`.
- **Components get into `components/ui/` only through `pnpm dlx shadcn@latest add <component>`.** Never
  write or paste one by hand. If the CLI fails, stop and ask (`libraries/shadcn-ui.md` §2).
- After `add`, the component is **our code** in `components/ui/`.
  - **Allowed:** add or adjust `cva` variants to match the component specs in DESIGN.md §11
    (for example the Badge's `success`/`warning`/`info` variants, Button `lg` = 40px).
  - **Not allowed:** hardcoded colors, removing accessibility props, renaming exports.
- Check DESIGN.md §11 after adding a component, and adjust its sizes and variants to match the spec.
- Feature-specific compositions go in `components/shared/` or the feature folder, not in `components/ui/`.

---

## 5. Theme switching
- `src/providers/theme-provider.tsx`: `light | dark | system`, saved in `localStorage` under
  `theme`, applied as the `dark` class on `<html>`.
- **No flash:** `index.html` has a tiny inline script that reads `localStorage` / `prefers-color-scheme`
  and sets the class before the app loads.
- `useTheme()` hook from `src/hooks/use-theme.ts`. The theme toggle sits in the top bar / user menu and the
  marketing footer.

## 6. Fonts
- Install from Fontsource (`@fontsource-variable/<font>`) and import once in `main.tsx`.
- Only the weights listed in DESIGN.md §4.1. Use `font-display: swap`.
- Script fonts (for example Arabic) load only when that locale is active.

## 7. Motion
- `src/lib/design-tokens.gen.ts` (generated) holds the `duration`, `ease` and `spring` values from DESIGN.md `motion`;
  `src/lib/motion.ts` re-exports them with presets, for
  use with `motion/react`. CSS transitions use `duration-150 ease-standard` utilities.
- Wrap the app in `<MotionConfig reducedMotion="user">`.
- Details in `06-libraries/motion.md`.

## 8. Right-to-left
- `<html dir="rtl" lang="…">` is set by the i18n provider.
- Logical utilities only (§4). Flip directional icons with `rtl:-scale-x-100`.
- Sheets open from the `end` side (`side="right"` becomes left in RTL; wrap it in a helper that reads `dir`).

## 9. Marketing pages
Marketing sections are composed from the specs in DESIGN.md §12. They use the same tokens and
components as the app and live where `03-architecture/frontend-structure.md` says.

## 10. UI "definition of done"
- [ ] Only tokens and `type-*` utilities, with no banned classes (`pnpm lint` passes).
- [ ] Checked in light and dark.
- [ ] Checked at 375px, 768px and 1280px.
- [ ] Loading, empty and error states built (DESIGN.md §13.3).
- [ ] Keyboard: tab order, visible focus, Esc closes overlays.
- [ ] RTL checked, if the product supports it.
- [ ] No component spec in DESIGN.md contradicts the code. If the design changed, DESIGN.md was updated first.
