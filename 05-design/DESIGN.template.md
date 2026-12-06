---
# ─────────────────────────────────────────────────────────────────────────────
# DESIGN TOKENS: the machine-readable source of truth.
# Prose below refers to these as {colors.primary}, {typography.body}, {radius.md} …
# A color token means "the value for the active theme".
# Every color token MUST have a light AND a dark value. Colors are hex (#rrggbb, or #rrggbbaa for alpha).
# ─────────────────────────────────────────────────────────────────────────────
name: <Product> Design System
version: 1
default-theme: <light | dark | system>

colors:
  light:
    # Base surfaces
    background: "#ffffff"           # page canvas
    foreground: "#0a0a0a"           # default text on background
    card: "#ffffff"                 # cards, panels, table containers
    card-foreground: "#0a0a0a"
    popover: "#ffffff"              # menus, popovers, dropdowns, tooltips
    popover-foreground: "#0a0a0a"
    # Brand / actions
    primary: "<hex>"                # main CTA, brand mark, active nav, links
    primary-foreground: "<hex>"     # text/icons on primary
    secondary: "<hex>"              # secondary buttons, subtle filled controls
    secondary-foreground: "<hex>"
    accent: "<hex>"                 # hover/selected background for rows, menu items, ghost buttons
    accent-foreground: "<hex>"
    muted: "<hex>"                  # quiet backgrounds: table header, code, disabled fill, skeleton
    muted-foreground: "<hex>"       # secondary text, placeholders, help text, captions
    # Feedback
    destructive: "<hex>"            # delete, errors
    destructive-foreground: "<hex>"
    success: "<hex>"
    success-foreground: "<hex>"
    warning: "<hex>"
    warning-foreground: "<hex>"
    info: "<hex>"
    info-foreground: "<hex>"
    # Lines and focus
    border: "<hex>"                 # hairlines: cards, dividers, table rows
    input: "<hex>"                  # form control borders
    ring: "<hex>"                   # focus ring
    # Data visualization (ordered: use 1 first)
    chart-1: "<hex>"
    chart-2: "<hex>"
    chart-3: "<hex>"
    chart-4: "<hex>"
    chart-5: "<hex>"
    # App sidebar
    sidebar: "<hex>"
    sidebar-foreground: "<hex>"
    sidebar-primary: "<hex>"        # active item indicator / icon
    sidebar-primary-foreground: "<hex>"
    sidebar-accent: "<hex>"         # hovered / active item background
    sidebar-accent-foreground: "<hex>"
    sidebar-border: "<hex>"
    sidebar-ring: "<hex>"
    # Extension tokens (OPTIONAL: only when §3.6 justifies them). Example:
    # brand-highlight: "<hex>"
  dark:
    background: "<hex>"
    foreground: "<hex>"
    card: "<hex>"
    card-foreground: "<hex>"
    popover: "<hex>"
    popover-foreground: "<hex>"
    primary: "<hex>"
    primary-foreground: "<hex>"
    secondary: "<hex>"
    secondary-foreground: "<hex>"
    accent: "<hex>"
    accent-foreground: "<hex>"
    muted: "<hex>"
    muted-foreground: "<hex>"
    destructive: "<hex>"
    destructive-foreground: "<hex>"
    success: "<hex>"
    success-foreground: "<hex>"
    warning: "<hex>"
    warning-foreground: "<hex>"
    info: "<hex>"
    info-foreground: "<hex>"
    border: "<hex>"
    input: "<hex>"
    ring: "<hex>"
    chart-1: "<hex>"
    chart-2: "<hex>"
    chart-3: "<hex>"
    chart-4: "<hex>"
    chart-5: "<hex>"
    sidebar: "<hex>"
    sidebar-foreground: "<hex>"
    sidebar-primary: "<hex>"
    sidebar-primary-foreground: "<hex>"
    sidebar-accent: "<hex>"
    sidebar-accent-foreground: "<hex>"
    sidebar-border: "<hex>"
    sidebar-ring: "<hex>"

typography:
  fonts:
    sans:    { family: "<Font>", fallback: "ui-sans-serif, system-ui, sans-serif", package: "@fontsource-variable/<font>", license: "OFL" }
    heading: { family: "<Font or same as sans>", fallback: "ui-sans-serif, system-ui, sans-serif", package: "<package>", license: "OFL" }
    mono:    { family: "<Font>", fallback: "ui-monospace, SFMono-Regular, Menlo, monospace", package: "@fontsource-variable/<font>", license: "OFL" }
    # Optional: a script-specific font when the product supports e.g. Arabic/Urdu (see §18)
    # arabic: { family: "Noto Sans Arabic", fallback: "sans-serif", package: "@fontsource-variable/noto-sans-arabic", license: "OFL" }
  scale:
    # token:       { font, size, mobile, weight, line-height, tracking }
    # Marketing
    display-xl:    { font: heading, size: 72px, mobile: 40px, weight: 600, line-height: 1.05, tracking: -0.03em }
    display-lg:    { font: heading, size: 56px, mobile: 34px, weight: 600, line-height: 1.1,  tracking: -0.025em }
    display-md:    { font: heading, size: 40px, mobile: 28px, weight: 600, line-height: 1.15, tracking: -0.02em }
    lead:          { font: sans,    size: 20px, mobile: 18px, weight: 400, line-height: 1.5,  tracking: -0.01em }
    eyebrow:       { font: sans,    size: 13px, mobile: 12px, weight: 600, line-height: 1.3,  tracking: 0.06em }
    # App + shared
    h1:            { font: heading, size: 30px, mobile: 24px, weight: 600, line-height: 1.2,  tracking: -0.02em }
    h2:            { font: heading, size: 24px, mobile: 20px, weight: 600, line-height: 1.25, tracking: -0.015em }
    h3:            { font: heading, size: 18px, mobile: 17px, weight: 600, line-height: 1.35, tracking: -0.01em }
    body-lg:       { font: sans,    size: 16px, mobile: 16px, weight: 400, line-height: 1.6,  tracking: 0 }
    body:          { font: sans,    size: 14px, mobile: 15px, weight: 400, line-height: 1.5,  tracking: 0 }
    body-sm:       { font: sans,    size: 13px, mobile: 13px, weight: 400, line-height: 1.45, tracking: 0 }
    label:         { font: sans,    size: 14px, mobile: 14px, weight: 500, line-height: 1.3,  tracking: 0 }
    caption:       { font: sans,    size: 12px, mobile: 12px, weight: 400, line-height: 1.4,  tracking: 0 }
    button:        { font: sans,    size: 14px, mobile: 15px, weight: 500, line-height: 1.2,  tracking: 0 }
    mono:          { font: mono,    size: 13px, mobile: 13px, weight: 400, line-height: 1.5,  tracking: 0 }
    numeric:       { font: sans,    size: 28px, mobile: 24px, weight: 600, line-height: 1.1,  tracking: -0.02em }  # KPI values, tabular-nums

radius:
  base: 8px          # the single knob; the scale below derives from it
  xs: 4px            # chips, small badges, checkbox
  sm: 6px            # inline tags, small buttons
  md: 8px            # buttons, inputs, menu items
  lg: 12px           # cards, dialogs, popovers
  xl: 16px           # large panels, media frames
  2xl: 24px          # marketing banners
  pill: 9999px       # status pills, segmented toggles
  full: 9999px       # avatars

spacing:
  unit: 4px          # everything is a multiple of 4
  scale: [0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128]
  section-y: { desktop: 96px, mobile: 64px }   # marketing section padding
  page-x:    { desktop: 32px, tablet: 24px, mobile: 16px }

layout:
  container-marketing: 1200px
  container-app: 1280px          # max width of app page content (tables may go full width)
  container-prose: 680px         # long-form text
  sidebar-width: 256px
  sidebar-collapsed: 56px
  topbar-height: 56px
  mobile-bottom-nav: <true | false>

shadows:
  light:
    xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)"
    sm: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)"
    md: "0 4px 12px -2px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)"
    lg: "0 12px 32px -8px rgb(0 0 0 / 0.16)"
  dark:
    xs: "none"
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.4)"
    md: "0 4px 16px -4px rgb(0 0 0 / 0.5)"
    lg: "0 16px 40px -8px rgb(0 0 0 / 0.6)"

motion:
  duration: { instant: 100ms, fast: 150ms, base: 200ms, slow: 300ms, slower: 500ms }
  easing:
    standard: "cubic-bezier(0.2, 0, 0, 1)"     # most UI transitions
    enter:    "cubic-bezier(0, 0, 0.2, 1)"     # elements appearing
    exit:     "cubic-bezier(0.4, 0, 1, 1)"     # elements leaving
    spring:   { stiffness: 400, damping: 30 }  # draggable / playful elements only

breakpoints: { sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px }

z-index: { base: 0, sticky: 10, overlay: 40, modal: 50, popover: 60, toast: 100 }   # popover = dropdowns, tooltips, selects
---

<!--
═══════════════════════════════════════════════════════════════════════════════
INSTRUCTIONS FOR THE AI WRITING THIS FILE (delete this comment block when done)
═══════════════════════════════════════════════════════════════════════════════
Output: DESIGN.md at the project root. It is the single source of truth for how the product looks and
feels, for both the in-app UI and the marketing pages.

Inputs, in this order:
  1. docs/product/business-specs.md: §4 (customer persona), §11 (product principles), §13 (platform
     requirements: device, languages, RTL), §18 (brand and look).
  2. Optional: one or two files from the guideline library's 05-design/references/ that match the
     brand's personality. Use them for direction only. Never copy a reference brand's name, logo,
     illustrations or exact palette. Shift hues, adapt the system to this product's customer, and make it its own.

Rules:
  - Keep EVERY section heading and every token key, in this order. Fill each <placeholder>.
    Where a section really doesn't apply, write "Not applicable: <reason>". Never delete a section.
  - Write tokens first (front matter), then the prose. Prose refers to tokens by name ({colors.primary}),
    and repeats hex values only in the color tables in §3.
  - Both themes are required. Dark is NOT an inverted light theme. Re-derive the surfaces (§17).
  - Every foreground/background pair in §3.7 must pass WCAG AA (4.5:1 for text, 3:1 for large text
    and UI parts). Compute the ratios and write them in.
  - Fonts must be free to self-host (OFL / Apache) and installable through Fontsource. Pick a
    script-capable fallback when the specs need non-Latin languages.
  - Use the core color tokens wherever they fit. Add extension tokens only as §3.6 allows.
  - Describe the system in plain design language. Don't name UI libraries or frameworks in this file.
  - The defaults already in this template (type scale, spacing, radius, components) are a tested
    baseline. Tune them to the brand; don't replace the structure.
  - Be specific: "8px 14px padding, {radius.md}", never "comfortable padding".
═══════════════════════════════════════════════════════════════════════════════
-->

# <Product> Design System

## 1. Overview

<!-- 2–4 short paragraphs: the feeling of the product, who it's for, and how that shapes the visual
system. Name the canvas, the single main accent, the type personality, and what carries hierarchy
(surface steps, borders, shadows or whitespace). -->

<Paragraph: overall feel and who it serves.>

<Paragraph: color approach (canvas, neutrals, the one accent and where it appears).>

<Paragraph: type personality, and what makes the layouts recognizable.>

**Key characteristics:**
- <for example: Neutral-first UI. {colors.primary} appears only on primary actions, active states, focus and links.>
- <for example: Hierarchy comes from 1px {colors.border} lines and surface steps, not heavy shadows.>
- <for example: Rounded but not bubbly: {radius.md} controls, {radius.lg} cards.>
- <…3 to 6 bullets>

## 2. Design principles

<!-- 4–6 principles that settle design arguments. Derive them from the product principles and the
customer persona. Each one is a rule that can be applied, not a slogan. -->

1. **<Principle>.** <What it means in practice, with an example.>
2. **<Principle>.** <…>

## 3. Colors

### 3.1 How color is used
- **Neutral first.** Most of the UI is {colors.background}, {colors.card}, {colors.muted} and text tokens.
  Color is used to mean something, not to decorate.
- **One main accent.** {colors.primary} is reserved for: <primary buttons, active navigation, links,
  focus, selected states, the brand mark>. It is never used for large backgrounds <except …>.
- **Color budget per screen:** at most one primary-filled element per view region (for example one
  primary button per form or dialog footer).
- **Status colors** (§3.3) only show status. They never decorate.
- **Never write raw color values in UI code.** Use tokens. If a needed color isn't a token, add it here first (§3.6).

### 3.2 Core tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | <hex> | <hex> | Page canvas |
| `foreground` | <hex> | <hex> | Body and heading text |
| `card` / `card-foreground` | <hex> / <hex> | <hex> / <hex> | Cards, panels, table containers |
| `popover` / `popover-foreground` | <hex> / <hex> | <hex> / <hex> | Menus, popovers, tooltips, command palette |
| `primary` / `primary-foreground` | <hex> / <hex> | <hex> / <hex> | Primary CTA, active states, links, brand mark |
| `secondary` / `secondary-foreground` | <hex> / <hex> | <hex> / <hex> | Secondary buttons, filled chips |
| `accent` / `accent-foreground` | <hex> / <hex> | <hex> / <hex> | Hover and selected row, menu item, ghost button hover |
| `muted` / `muted-foreground` | <hex> / <hex> | <hex> / <hex> | Quiet fills / secondary text, placeholders, captions |
| `border` | <hex> | <hex> | Hairlines, dividers, card outlines |
| `input` | <hex> | <hex> | Form control borders |
| `ring` | <hex> | <hex> | Focus ring |

### 3.3 Status colors

| Token | Light | Dark | Use |
|---|---|---|---|
| `destructive` / `-foreground` | <hex> / <hex> | <hex> / <hex> | Delete actions, error text, error borders |
| `success` / `-foreground` | <hex> / <hex> | <hex> / <hex> | Completed, paid, connected, saved |
| `warning` / `-foreground` | <hex> / <hex> | <hex> / <hex> | Pending, needs attention, approaching a limit |
| `info` / `-foreground` | <hex> / <hex> | <hex> / <hex> | Neutral notices, tips, "new" |

**Soft variants** (badges, alert backgrounds): the status color at 10–15% opacity over the surface, with
the full-strength status color as text. Don't create separate tokens for these.

### 3.4 Chart palette

| Token | Light | Dark | Typical meaning |
|---|---|---|---|
| `chart-1` | <hex> | <hex> | <primary series, usually close to primary> |
| `chart-2` | <hex> | <hex> | <…> |
| `chart-3` | <hex> | <hex> | <…> |
| `chart-4` | <hex> | <hex> | <…> |
| `chart-5` | <hex> | <hex> | <…> |

Rules: use them in order. Use at most 5 series per chart (group the rest as "Other"). Adjacent series
must be told apart by lightness as well as hue. Gridlines use {colors.border}, axis labels use
{colors.muted-foreground} in {typography.caption}.

### 3.5 Sidebar

| Token | Light | Dark | Use |
|---|---|---|---|
| `sidebar` / `sidebar-foreground` | <hex> / <hex> | <hex> / <hex> | Sidebar surface and text |
| `sidebar-primary` / `-foreground` | <hex> / <hex> | <hex> / <hex> | Active item indicator / workspace mark |
| `sidebar-accent` / `-foreground` | <hex> / <hex> | <hex> / <hex> | Hovered or active item background |
| `sidebar-border` / `sidebar-ring` | <hex> / <hex> | <hex> / <hex> | Sidebar divider / focus |

### 3.6 Extension tokens

<!-- Default: "None. The core set covers this product." Add a token ONLY when ALL are true:
  1. no core token has the right meaning;
  2. it will be used in 3+ places or is part of the brand identity;
  3. it has a light AND dark value, plus a -foreground value if text sits on it.
Max 4 extension tokens. Name them by meaning (brand-highlight, premium), never by hue (purple). -->

| Token | Light | Dark | Why it exists | Where it's used |
|---|---|---|---|---|
| <none> | | | | |

### 3.7 Contrast check

| Pair | Light ratio | Dark ratio | Passes |
|---|---|---|---|
| `foreground` on `background` | <x:1> | <x:1> | AA |
| `muted-foreground` on `background` | <x:1> | <x:1> | AA |
| `muted-foreground` on `muted` | <x:1> | <x:1> | AA |
| `primary-foreground` on `primary` | <x:1> | <x:1> | AA |
| `secondary-foreground` on `secondary` | <x:1> | <x:1> | AA |
| `destructive` text on `background` | <x:1> | <x:1> | AA |
| `ring` against `background` | <x:1> | <x:1> | 3:1 UI |
| `input` border against `background` | <x:1> | <x:1> | 3:1 UI (or a visible label) |

## 4. Typography

### 4.1 Font families
- **<Sans>** ({typography.fonts.sans}): <why it fits, which weights are used (for example 400/500/600)>.
- **<Heading>** ({typography.fonts.heading}): <same as sans, or a contrasting display face, and why>.
- **<Mono>** ({typography.fonts.mono}): code, IDs, keyboard shortcuts, tabular technical values.

### 4.2 Scale

The values live in the `typography.scale` tokens. Marketing tokens (`display-*`, `lead`, `eyebrow`) are
**never** used inside the app. App screens top out at {typography.h1}.

| Token | Desktop / Mobile | Weight | Use |
|---|---|---|---|
| `display-xl` | 72 / 40 | 600 | Hero headline (one per page) |
| `display-lg` | 56 / 34 | 600 | Section headline |
| `display-md` | 40 / 28 | 600 | Sub-section headline, pricing title |
| `lead` | 20 / 18 | 400 | Hero subtext, section intro |
| `eyebrow` | 13 / 12 | 600 | Uppercase label above a section headline |
| `h1` | 30 / 24 | 600 | Page title in app |
| `h2` | 24 / 20 | 600 | Section title, dialog title on large dialogs |
| `h3` | 18 / 17 | 600 | Card title, dialog title |
| `body-lg` | 16 / 16 | 400 | Marketing body, long-form reading |
| `body` | 14 / 15 | 400 | **Default app text**, table cells, inputs |
| `body-sm` | 13 / 13 | 400 | Dense tables, secondary info |
| `label` | 14 / 14 | 500 | Form labels, nav items |
| `caption` | 12 / 12 | 400 | Meta, timestamps, help text, axis labels |
| `button` | 14 / 15 | 500 | All button labels |
| `mono` | 13 / 13 | 400 | Code, IDs |
| `numeric` | 28 / 24 | 600 | KPI values (tabular numbers) |

<!-- Tune sizes/weights/tracking to the brand. Keep the token names. -->

### 4.3 Rules
- Use **one weight step** for hierarchy before reaching for size. Avoid weights above <600/700>.
- **Negative tracking** grows with size (display ≈ -0.03em). Body is 0. Eyebrows are positive and uppercase.
- **Numbers:** use `tabular-nums` in tables, KPIs, prices and timers.
- **Line length:** 60–75 characters for prose ({layout.container-prose}).
- **Case:** sentence case everywhere (titles, buttons, labels). Uppercase only for {typography.eyebrow}.
- On mobile, inputs use at least 16px text so browsers don't zoom on focus.

## 5. Layout & spacing

### 5.1 Spacing
- Base unit {spacing.unit} (4px). Use only values from `spacing.scale`.
- **Inside components:** 4–12px. **Between related items:** 8–16px. **Between groups:** 24–32px.
  **Between page sections (app):** 32–48px. **Marketing sections:** {spacing.section-y}.
- Page horizontal padding: {spacing.page-x}.

### 5.2 Marketing grid
- Container {layout.container-marketing}, centered, 12-column grid, 24px gutters (16px on mobile).
- Feature grids: 3 columns on desktop, 2 on tablet, 1 on mobile.
- <Whitespace philosophy: for example "Generous. Sections breathe; one idea per section.">

### 5.3 App shell
```
┌──────────┬──────────────────────────────────────────┐
│          │ Top bar ({layout.topbar-height})         │
│ Sidebar  ├──────────────────────────────────────────┤
│ (256px)  │ Page header: h1 + description + actions  │
│          │ ──────────────────────────────────────── │
│          │ Content (max {layout.container-app})     │
└──────────┴──────────────────────────────────────────┘
```
- Sidebar: {layout.sidebar-width}, collapsible to {layout.sidebar-collapsed} (icons only). Below `lg`
  it becomes an off-canvas sheet. <If mobile-bottom-nav is true: 3–5 main destinations move to a bottom bar below `md`.>
- **Page header:** {typography.h1} title + {typography.body} {colors.muted-foreground} description on
  the left, page actions on the right (primary action rightmost). Stacks on mobile.
- **Density:** default rows 44px. Dense tables 36px. Touch layouts at least 48px.
- Settings-style pages use a 2-column form layout on desktop (label + description on the left, controls
  on the right) and stack on mobile.

## 6. Shapes

| Token | Value | Use |
|---|---|---|
| `radius.xs` | 4px | Checkbox, small badge, kbd |
| `radius.sm` | 6px | Inline tag, small button |
| `radius.md` | 8px | Buttons, inputs, selects, menu items, tooltips |
| `radius.lg` | 12px | Cards, dialogs, popovers, dropdown panels |
| `radius.xl` | 16px | Large panels, product screenshot frames, image tiles |
| `radius.2xl` | 24px | Marketing CTA banners |
| `radius.pill` | 9999px | Status pills, segmented toggles<, CTAs if the brand uses pill buttons> |
| `radius.full` | 9999px | Avatars, icon-only round buttons |

Rule: **nested radius = outer radius − padding** (a 12px card with 4px padding holds 8px items).
<Brand rule: for example "Buttons are never pill-shaped" or "All CTAs are pills".>

## 7. Elevation & depth

| Level | Light | Dark | Use |
|---|---|---|---|
| 0: flat | {colors.background}, no border | same | Page body |
| 1: raised | {colors.card} + 1px {colors.border} + {shadows.xs} | {colors.card} (one step lighter than background) + 1px {colors.border} | Cards, tables, panels |
| 2: floating | {colors.popover} + 1px {colors.border} + {shadows.md} | {colors.popover} (two steps lighter) + 1px {colors.border} + {shadows.md} | Dropdowns, popovers, hover cards |
| 3: overlay | {colors.background} + {shadows.lg}, scrim behind | same | Dialogs, sheets, command palette |
| Focus | 2px {colors.ring} outline, 2px offset (or ring at 50% opacity) | same | Every focusable element |

- **Scrim:** black at 50% (light) / 70% (dark) opacity behind modal overlays.
- In dark mode, depth comes from **lighter surfaces**, not shadows.
- <Brand rule: for example "No gradients on surfaces" or "Subtle top highlight on raised panels in dark mode".>

## 8. Iconography
- Icon set: **<Lucide>**. Stroke <1.5 / 2>px. Never mix icon sets.
- Sizes: 16px inline and in buttons, 20px in navigation, 24px for feature/empty-state icons
  (in a 40–48px tinted container).
- Icons take the color of the text next to them. Icon-only buttons always have an accessible label
  and a tooltip.
- Directional icons (arrows, chevrons) flip in right-to-left layouts. Others don't.

## 9. Imagery & illustration
- <Photography style: real, warm, local people / product screenshots / none>
- <Illustration style: none / flat spot illustrations in brand colors / 3D>
- Product screenshots sit in {radius.xl} frames with a 1px {colors.border} and {shadows.lg}.
- Avatars: {radius.full}. Fallback is initials on {colors.muted} in {colors.muted-foreground}.
- Images always have fixed aspect ratios (16:9 media, 1:1 avatars, 4:3 cards) and use `object-cover`.
- Empty states use an icon in a tinted circle, not a large illustration, <unless the brand calls for illustrations>.

## 10. Motion
- **Purpose only:** motion explains a change (appear, move, expand). It never decorates.
- Hover and press color changes: {motion.duration.fast} {motion.easing.standard}.
- Popovers and dropdowns: fade + 4px slide/scale from the trigger side, {motion.duration.fast} in /
  {motion.duration.instant} out.
- Dialogs and sheets: {motion.duration.base} {motion.easing.enter} in, {motion.duration.fast}
  {motion.easing.exit} out.
- Page or route changes: no full-page animation. Content may fade in over {motion.duration.base}.
- Lists: when staggering, use 30–50ms between items, at most 6 items.
- Marketing: elements may reveal on scroll (fade + 8–16px rise, {motion.duration.slow}), once, never on
  every scroll.
- **Reduced motion:** when `prefers-reduced-motion` is set, replace movement with opacity changes only,
  and turn off auto-playing animation.
- Never animate layout properties of large areas (width/height of the page). Animate transform and opacity.

## 11. Components: app

<!-- Each spec uses tokens only. Keep the component names. Tune values to the brand. -->

### Buttons

| Variant | Background | Text | Border | Hover | Use |
|---|---|---|---|---|---|
| `primary` | {colors.primary} | {colors.primary-foreground} | none | primary darkened ~8% (light) / lightened ~8% (dark) | The one main action |
| `secondary` | {colors.secondary} | {colors.secondary-foreground} | none | secondary ±4% | Secondary actions |
| `outline` | {colors.background} | {colors.foreground} | 1px {colors.input} | {colors.accent} | Neutral actions, toolbars |
| `ghost` | transparent | {colors.foreground} | none | {colors.accent} | Low emphasis, icon buttons, table row actions |
| `destructive` | {colors.destructive} | {colors.destructive-foreground} | none | destructive ±8% | Irreversible delete (inside confirmation dialogs) |
| `link` | transparent | {colors.primary} | none | underline | Inline navigation |

| Size | Height | Padding x | Text | Icon |
|---|---|---|---|---|
| `sm` | 32px | 12px | {typography.body-sm} 500 | 16px |
| `default` | 36px | 16px | {typography.button} | 16px |
| `lg` | 40px (44px touch) | 20px | {typography.button} | 16px |
| `icon` | 36×36px | — | — | 16px |

States: **focus** shows the ring (§7). **Disabled** is 50% opacity with no pointer. **Loading** shows a
spinner in place of the leading icon, keeps the width, and blocks clicks. Radius {radius.md}
<or {radius.pill}>. The icon gap is 8px.

### Form controls
- **Text input / textarea / select trigger:** height 36px (40px on touch), padding 8px 12px,
  {colors.background} fill, 1px {colors.input}, {radius.md}, {typography.body}. Placeholder in
  {colors.muted-foreground}. Focus: border {colors.ring} + ring.
  Error: border {colors.destructive}, with the error text below.
- **Checkbox:** 16px, {radius.xs}. **Radio:** 16px circle. Checked fill {colors.primary}.
- **Switch:** 36×20px track. On: {colors.primary}. Off: {colors.input}. Use it only for settings that
  apply immediately.
- **Field anatomy:** label ({typography.label}) → 6px → control → 6px → help text or error
  ({typography.caption}; {colors.muted-foreground} or {colors.destructive}). Required fields are marked
  with "(optional)" on the optional ones, not an asterisk on the required ones.
- Fields stack vertically with 16–20px gaps. Group related fields under a {typography.h3} heading with
  24–32px between groups.

### Card
{colors.card}, 1px {colors.border}, {radius.lg}, padding 24px (16px on mobile), {shadows.xs} in light mode.
Header: {typography.h3} title + {typography.body-sm} {colors.muted-foreground} description. The footer
holds actions, right-aligned.

### Badge / status pill
Height 22px, padding 2px 8px, {typography.caption} 500, {radius.pill}.
Variants: `neutral` ({colors.secondary}), `outline` (1px {colors.border}), and `success`, `warning`,
`destructive`, `info` as soft variants (§3.3). An optional 6px status dot sits before the text.
**Every status in the product maps to exactly one variant.** List the mapping in §13.4.

### Table / data table
- Container: card style (border + {radius.lg}), overflowing horizontally on small screens.
- Header row: {colors.muted} background, {typography.caption} 500 in {colors.muted-foreground}
  <uppercase or sentence case>, 40px tall.
- Rows: 44px tall (36px dense), 1px {colors.border} between rows, hover {colors.accent}, selected
  {colors.accent} + a checkbox.
- Numbers are right-aligned and tabular. Text is left-aligned. Actions go in the last column as a ghost
  icon button (⋯) that opens a menu.
- The toolbar above the table holds search (left), filters, and view options and the primary action (right).
- Pagination sits below: "Showing 1–20 of 240" on the left, page controls on the right.
- On mobile, a table with more than 4 columns becomes a **card list** (one card per row).

### Tabs
- **Underline tabs** (page sections): {typography.label}, inactive {colors.muted-foreground}, active
  {colors.foreground} with a 2px {colors.primary} <or foreground> bottom bar.
- **Segmented tabs** (switching views inside a card): {colors.muted} track, {radius.md}; active segment
  {colors.background} + {shadows.xs}.

### Overlays
- **Dialog:** max width 480px (sm), 640px (md), 800px (lg). {radius.lg}, padding 24px. Title
  {typography.h3}, description {colors.muted-foreground}. Footer actions right-aligned, primary last.
  On mobile it becomes a bottom sheet.
- **Sheet:** slides in from the side (right on desktop), width 400–560px. Use it for create/edit forms
  that need context from the page behind.
- **Popover / dropdown menu:** {colors.popover}, 1px {colors.border}, {radius.lg}, {shadows.md},
  4px padding. Items are 32px, {radius.sm}, hover {colors.accent}. Destructive items use
  {colors.destructive} text, separated by a divider.
- **Tooltip:** {colors.foreground} background with {colors.background} text (inverted),
  {typography.caption}, {radius.md}, padding 4px 8px, 300ms delay.
- **Confirmation dialog:** for anything destructive. The title states the action ("Delete 3 leads?").
  The body states the consequence. The confirm button repeats the verb ("Delete leads").

### Toast
Bottom-right on desktop, top-center on mobile. {colors.popover}, 1px {colors.border}, {radius.lg},
{shadows.lg}. Title {typography.label} + optional description. Status icon colored by type. Auto-dismiss
after 4–6s. Errors stay until dismissed. At most 3 visible.

### Alert / banner
Inline message in a page or form: soft status background, 1px status border at 30% opacity,
{radius.md}, icon + title + description, optional action link.

### Avatar
Sizes 24 / 32 / 40 / 64px, {radius.full}. Groups overlap by 25% with a 2px {colors.background} ring.

### Sidebar navigation
{colors.sidebar} surface, 1px {colors.sidebar-border} on the inline-end side. Workspace/brand switcher
on top, nav groups with {typography.caption} labels, user menu at the bottom. Items: 32–36px,
{radius.md}, 20px icon + {typography.label}. Hover {colors.sidebar-accent}. Active
{colors.sidebar-accent} + {colors.sidebar-accent-foreground} <+ 2px {colors.sidebar-primary} indicator>.

### Top bar
{layout.topbar-height}, {colors.background}, 1px {colors.border} bottom. Holds: sidebar toggle,
breadcrumbs, global search (⌘K) <, notifications, theme toggle, user menu>.

### Stat / KPI card
Card style. Label {typography.body-sm} {colors.muted-foreground} → value {typography.numeric} →
change ("+12% vs last week") as {typography.caption} in success or destructive color with an arrow
icon. An optional sparkline uses {colors.chart-1}.

### Charts
Card container with a title + description + optional range selector. Use 1–2px lines, bars with a top
radius of {radius.xs}, gridlines in {colors.border}, a tooltip styled like the popover, and a legend
above or below (never inside the plot). Empty data shows the empty state, not a blank chart.

### Empty state
Centered in its container: 40–48px icon in a {colors.muted} circle → {typography.h3} title (what's
missing) → {typography.body} {colors.muted-foreground} one-line explanation → the primary action that
fixes it.

### Loading
- **Skeletons** for content that has a known shape (tables, cards, lists): {colors.muted} blocks with
  {radius.sm} and a gentle pulse.
- **Spinners** only inside buttons or for actions that take under 2 seconds.
- **Progress bar** for uploads and long jobs. Show a percentage when it's known.
- Never show a full-page spinner after the first load.

### Error state
Same layout as the empty state, with a {colors.destructive} icon. Plain-language cause, a "Try again"
action, and an optional "Contact support" link. Never show raw error codes as the headline.

### Pagination, breadcrumbs, command palette
- Pagination: ghost buttons 32px; the current page uses the outline style.
- Breadcrumbs: {typography.body-sm}, {colors.muted-foreground}, the current page in {colors.foreground},
  separator "/" or chevron.
- Command palette (⌘K): dialog 640px, search input on top, grouped results, 40px items, keyboard hints in
  {typography.mono}.

## 12. Components: marketing

### Top nav
64px tall, sticky, {colors.background} at 80% opacity with a backdrop blur, 1px {colors.border} bottom
after scrolling. Logo on the left, 3–6 links in the center ({typography.label}), and "Sign in" (ghost)
+ primary CTA on the right. Below `md` it collapses to a menu button that opens a full-height sheet.

### Hero
{typography.eyebrow} (optional) → {typography.display-xl} headline (max ~12 words, max-width ~16ch per
line) → {typography.lead} subtext in {colors.muted-foreground} (max 2 lines) → CTA pair (primary `lg`
+ outline `lg`) → visual (product screenshot frame or photo). Padding: 128px top desktop / 80px mobile.
<Alignment: centered or left-aligned.>

### Logo cloud
A {typography.caption} line ("Trusted by …") above 5–8 logos in grayscale at 60% opacity, 24–28px tall.

### Feature grid
{typography.eyebrow} + {typography.display-md} + {typography.lead} intro, then a 3-up grid of feature
cards: icon in a tinted 40px square → {typography.h3} → {typography.body} {colors.muted-foreground}.

### Feature split
Two columns: text (eyebrow, display-md, lead, 3 bullet benefits, link) and visual. Alternate sides
down the page. Stack on mobile with the visual after the text.

### Testimonial
Card with {typography.body-lg} quote, avatar 40px, name {typography.label}, role
{typography.caption} {colors.muted-foreground}. Real results over praise ("12 more bookings a week").

### Pricing
2–4 plan cards in a row. The recommended plan is raised (1px {colors.primary} border + "Recommended"
badge). Each card: plan name → price {typography.display-md} + period → one-line description → CTA
(full width) → feature checklist. Monthly/yearly segmented toggle above the cards. Comparison table
below; it becomes an accordion on mobile.

### FAQ
An accordion of 6–10 questions, in {layout.container-prose} width. Question in {typography.h3},
answer in {typography.body-lg} {colors.muted-foreground}.

### CTA banner
Full-width panel near the bottom: {radius.2xl}, <{colors.primary} fill with {colors.primary-foreground}
text / {colors.muted} fill>, padding 64px (40px mobile), {typography.display-md} headline + one CTA.

### Footer
{colors.background} or {colors.muted}, 1px {colors.border} top. Logo + one-line pitch on the left, 3–4
link columns ({typography.body-sm}, headers in {typography.label}), and a bottom row with copyright,
legal links, theme toggle and language switcher.

## 13. Patterns

### 13.1 Forms
- One column. Labels above the fields. Primary action at the bottom, aligned with the inputs
  (full-width on mobile).
- Validate on blur, then on change once a field has shown an error. Validate everything on submit,
  then focus the first invalid field.
- Error messages say how to fix the problem ("Enter a phone number with country code"), not just that
  it's wrong.
- Long forms are split into steps or sections. Show progress for 3+ steps.
- Unsaved changes: warn before leaving the page. Sticky save bar for long settings pages.

### 13.2 Feedback
| Situation | Pattern |
|---|---|
| Action succeeded (quick, visible result) | No toast. The UI updates (optimistically where it's safe). |
| Action succeeded (result not visible) | Success toast |
| Action failed | Error toast with a retry, or an inline error near the cause |
| Destructive action | Confirmation dialog, then a toast with "Undo" where possible |
| Background job started | Info toast + status in the relevant list |
| Form field invalid | Inline error under the field |

### 13.3 States every screen must design for
Loading (skeleton) · empty (first use) · empty (no results for a filter, with a "Clear filters" action)
· error · partial data · long content (truncation with a tooltip, wrapping rules) · permission denied ·
offline / slow network <if relevant>.

### 13.4 Status → color mapping
<List every status in the product (from the business spec's data lifecycles) and its badge variant.>

| Status | Badge variant |
|---|---|
| <New> | `info` |
| <Paid> | `success` |
| <Lost> | `neutral` |

### 13.5 Navigation
- At most 7 top-level sidebar items, grouped with labels if there are more.
- Every page has one clear h1 and, where relevant, breadcrumbs.
- Detail pages: header (title, status badge, key actions) → tabs → content. Use a back link on mobile.

### 13.6 Onboarding
<Guided first-run: checklist card on the home screen, empty states that teach, sample data, etc.>

## 14. Content & voice
- **Voice:** <3 adjectives from the brand, for example "simple, warm, direct">. Write for <the customer persona>.
- **Sentence case** for everything. No ALL CAPS except eyebrows.
- **Buttons** are a verb + noun: "Add lead", "Send reminder". Never "OK", "Submit" or "Yes".
- **Errors:** what happened + how to fix it. Never blame the user. No codes in the headline.
- **Empty states:** what this place is for + the first step.
- **Numbers and dates:** use the locale's format. Relative times ("2 hours ago") for under 7 days,
  absolute dates after that. Currency always shows a symbol/code.
- **Glossary:** use the exact terms from the business spec's glossary.
- <Words to avoid: for example marketing jargon, "leverage", "synergy".>

## 15. Accessibility
- WCAG 2.2 AA is the floor. Every token pair in §3.7 passes.
- Every interactive element is keyboard-reachable, with a visible focus ring (§7). Never remove outlines
  without replacing them.
- Touch targets are at least 44×44px on touch devices (the visual can be smaller, with a larger hit area).
- Color is never the only signal: pair it with an icon, text or pattern (status badges have text, charts
  have labels).
- Every form control has a visible label. Placeholders are not labels.
- Dialogs trap focus and return it to the trigger. Esc closes overlays.
- Honor `prefers-reduced-motion` (§10) and `prefers-color-scheme` (§17).
- Images have alt text. Decorative images have empty alt text. Icon-only buttons have aria-labels.

## 16. Responsive behavior

| Breakpoint | Width | App changes | Marketing changes |
|---|---|---|---|
| base | < 640px | Single column. Sidebar becomes a sheet <or bottom nav>. Tables become card lists. Dialogs become bottom sheets. | Single column. Display sizes use their mobile values. Nav becomes a menu button. |
| `sm` | ≥ 640px | Two-column forms are allowed | Feature grid 2-up |
| `md` | ≥ 768px | Tables return | |
| `lg` | ≥ 1024px | Sidebar is persistent | Feature grid 3-up, split layouts side by side |
| `xl` | ≥ 1280px | Content reaches its max width | Full container width |

- <Phone-first products: design the mobile layout first, and test core flows at 375px.>
- Sticky bottom action bar on mobile for primary form actions.
- Never rely on hover for essential information (touch has no hover).

## 17. Theming: light & dark
- Both themes ship. The default is {default-theme}. The user can choose Light / Dark / System, and the
  choice is remembered.
- **Dark is designed, not inverted:**
  - background is a near-black <with a slight brand-tinted hue>, never pure #000000;
  - surfaces get **lighter** as they rise (background < card < popover);
  - text is off-white, never pure #ffffff on large areas;
  - primary may be lightened or desaturated so it keeps its contrast without glowing;
  - shadows are weaker; borders carry the separation.
- Images and logos: provide dark-mode variants where a logo disappears against a dark background.
- Charts re-use the same order with dark-tuned values (`chart-*` dark).
- Switching theme must not cause a flash on load (resolve the theme before first paint).

## 18. Internationalization & right-to-left
<If the business spec requires RTL or multiple languages; otherwise write "English only, left-to-right.
Still use logical spacing so RTL can be added later.">
- Layout uses **logical** directions (start/end, not left/right) everywhere.
- In RTL, mirror the layout, directional icons, the sidebar side and the progress direction. Don't
  mirror logos, media controls, charts' time axes <decide>, or phone numbers.
- Text can grow by 30–40% when translated: never use fixed widths on text containers or buttons.
- Script fonts: <for example Noto Sans Arabic for Arabic/Urdu, with line-height increased to ≥1.6 for body>.
- Numbers, dates and currency use the locale's format.

## 19. Do's and don'ts

### Do
- <Use {colors.primary} only for …>
- <Use surface steps and borders for hierarchy.>
- Use tokens for every color, radius, shadow and font size.
- Design the empty, loading and error state of every screen.
- <…brand-specific rules>

### Don't
- Don't hardcode colors, font sizes or shadows in components.
- Don't introduce a second accent color without adding it in §3.6.
- Don't use marketing typography (`display-*`) inside the app.
- Don't put more than one primary button in a view region.
- Don't use pure black (#000000) as a dark canvas or pure white text on large dark areas.
- <…brand-specific rules>

## 20. Iteration guide
1. Change tokens here first, then the code. Code never invents a value that isn't in this file.
2. Work on one component at a time and refer to it by its name in §11/§12.
3. A new component gets a spec in §11 or §12 before it's built, written in tokens.
4. A new color need goes through §3.6. Add a new status to §13.4.
5. Check both themes and the mobile layout before calling a UI change done.
6. Record decisions that aren't obvious in §21.

## 21. Decisions & known gaps
- <for example "Fonts are free substitutes for the reference brand's proprietary fonts.">
- <for example "No illustration system yet. Empty states use icons.">
- <for example "Data-dense admin views may need a compact density mode later.">
