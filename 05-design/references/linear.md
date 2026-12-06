---
name: Linear-inspired reference
kind: design-reference
source: sources/linear.md          # measured from linear.app: read it for full component specs
personality: precise, calm, technical, premium
best-for: dev tools, productivity, issue tracking, power-user SaaS
default-theme: dark
derived: light theme (Linear's marketing ships dark only; light is built from the app's light mode and the source's inverse surfaces)

colors:
  light:
    background: "#ffffff"
    foreground: "#1b1c1f"
    card: "#ffffff"
    card-foreground: "#1b1c1f"
    popover: "#ffffff"
    popover-foreground: "#1b1c1f"
    primary: "#5e6ad2"
    primary-foreground: "#ffffff"
    secondary: "#f1f2f4"
    secondary-foreground: "#1b1c1f"
    accent: "#f1f2f4"
    accent-foreground: "#1b1c1f"
    muted: "#f6f7f9"
    muted-foreground: "#62666d"
    destructive: "#d6363e"
    destructive-foreground: "#ffffff"
    success: "#1a7f37"
    success-foreground: "#ffffff"
    warning: "#f2c94c"
    warning-foreground: "#1b1c1f"
    info: "#2f6fd6"
    info-foreground: "#ffffff"
    border: "#e6e7ea"
    input: "#d5d7dc"
    ring: "#5e69d1"
    chart-1: "#5e6ad2"
    chart-2: "#2f9ee0"
    chart-3: "#1a7f37"
    chart-4: "#e5862d"
    chart-5: "#a35bd1"
    sidebar: "#f6f7f9"
    sidebar-foreground: "#3c3f45"
    sidebar-primary: "#5e6ad2"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#eceef1"
    sidebar-accent-foreground: "#1b1c1f"
    sidebar-border: "#e6e7ea"
    sidebar-ring: "#5e69d1"
  dark:
    background: "#010102"          # source canvas: near-black with a faint blue tint
    foreground: "#f7f8f8"          # source ink
    card: "#0f1011"                # surface-1
    card-foreground: "#f7f8f8"
    popover: "#191a1b"             # surface-3
    popover-foreground: "#f7f8f8"
    primary: "#5e6ad2"             # lavender-blue
    primary-foreground: "#ffffff"
    secondary: "#141516"           # surface-2 (secondary button / selected tab)
    secondary-foreground: "#f7f8f8"
    accent: "#1c1d1f"
    accent-foreground: "#f7f8f8"
    muted: "#0f1011"
    muted-foreground: "#8a8f98"    # ink-subtle
    destructive: "#eb5757"
    destructive-foreground: "#010102"
    success: "#27a644"             # the only semantic color on marketing
    success-foreground: "#010102"
    warning: "#f2c94c"
    warning-foreground: "#010102"
    info: "#4ea7fc"
    info-foreground: "#010102"
    border: "#23252a"              # hairline
    input: "#34363c"               # hairline-strong
    ring: "#5e69d1"                # primary-focus (render at 50% opacity, 2px)
    chart-1: "#828fff"
    chart-2: "#4ea7fc"
    chart-3: "#27a644"
    chart-4: "#f2994a"
    chart-5: "#bb87f5"
    sidebar: "#08090a"
    sidebar-foreground: "#d0d6e0"  # ink-muted
    sidebar-primary: "#5e6ad2"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#1c1d1f"
    sidebar-accent-foreground: "#f7f8f8"
    sidebar-border: "#1c1d1f"
    sidebar-ring: "#5e69d1"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "SF Pro Text, -apple-system, system-ui, Segoe UI, Roboto, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "Linear Text" }
    heading: { family: "Inter", fallback: "SF Pro Display, -apple-system, system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "Linear Display" }
    mono:    { family: "JetBrains Mono", fallback: "ui-monospace, SF Mono, Menlo, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL", substitutes: "Linear Mono" }
  scale-overrides:            # from source hierarchy
    display-xl: { size: 80px, mobile: 36px, weight: 600, line-height: 1.05, tracking: -3.0px }
    display-lg: { size: 56px, mobile: 34px, weight: 600, line-height: 1.10, tracking: -1.8px }
    display-md: { size: 40px, mobile: 28px, weight: 600, line-height: 1.15, tracking: -1.0px }
    h1:         { size: 28px, weight: 600, line-height: 1.20, tracking: -0.6px }   # source "headline"
    h2:         { size: 22px, weight: 500, line-height: 1.25, tracking: -0.4px }   # source "card-title"
    lead:       { size: 20px, weight: 400, line-height: 1.40, tracking: -0.2px }   # source "subhead"
    body-lg:    { size: 18px, weight: 400, line-height: 1.50, tracking: -0.1px }
    body:       { size: 16px, mobile: 16px, weight: 400, line-height: 1.50, tracking: -0.05px }   # marketing body; app body may stay 14px
    body-sm:    { size: 14px, weight: 400, line-height: 1.50 }
    eyebrow:    { size: 13px, weight: 500, line-height: 1.30, tracking: 0.4px }
    button:     { size: 14px, weight: 500, line-height: 1.20 }

radius: { base: 8px, xs: 4px, sm: 6px, md: 8px, lg: 12px, xl: 16px, 2xl: 24px, pill: 9999px, full: 9999px }

spacing:
  section-y: { desktop: 96px, mobile: 64px }

shadows:
  light:
    xs: "0 1px 2px 0 rgb(0 0 0 / 0.04)"
    sm: "0 1px 3px 0 rgb(0 0 0 / 0.06)"
    md: "0 4px 16px -4px rgb(0 0 0 / 0.10)"
    lg: "0 16px 40px -12px rgb(0 0 0 / 0.18)"
  dark:
    xs: "none"
    sm: "none"
    md: "inset 0 1px 0 0 rgb(255 255 255 / 0.04)"
    lg: "0 24px 64px -16px rgb(0 0 0 / 0.8), inset 0 1px 0 0 rgb(255 255 255 / 0.05)"
---

# Linear-inspired reference

> Full measured spec: [sources/linear.md](sources/linear.md). This file maps it onto the template tokens.

## 1. Overview
The deepest dark canvas in the collection (`#010102`, near-black with a faint blue tint), with a
**surface ladder** (canvas → surface-1 `#0f1011` → surface-2 `#141516` → surface-3 `#191a1b` → `#1c1d1f`)
and hairlines from `#23252a` upward carrying all hierarchy. There are no drop shadows. One chromatic
accent, lavender-blue `#5e6ad2` (hover `#828fff`, focus `#5e69d1`), is used only on the brand mark,
the primary CTA, focus rings and link emphasis. Tight, confident type with aggressive negative tracking
(-3px at 80px). The marketing pages are a dark frame for high-fidelity product screenshots.

## 2. Principles
1. **Quiet chrome, loud content.** Product UI screenshots lead every section.
2. **Hierarchy by lift.** Move one step up the surface ladder rather than adding a shadow or color. Don't skip levels.
3. **Accent is scarce.** Brand mark, primary CTA, focus and links only.

## 3. Color mapping notes
- Source `surface-1…4` → `card`, `secondary`, `popover`, `accent` (in ladder order).
- Source `ink / ink-muted / ink-subtle / ink-tertiary` → `foreground` / `sidebar-foreground` /
  `muted-foreground` / disabled text (use `muted-foreground` at 70%).
- Primary hover `#828fff` = primary lightened. The pressed state uses `#5e69d1`.
- Inverse white pill CTA (rare section openers): `foreground` fill with `background` text.
- In-product tags may use a richer palette (red, orange, yellow, green, blue, purple) as **dots only**.

## 6. Shapes
Buttons and inputs {radius.md} 8px. Cards {radius.lg} 12px. Screenshot panels {radius.xl} 16px.
CTA banners {radius.2xl} (rare). Status pills and pricing tabs {radius.pill}. **CTAs are never pills.**

## 7. Elevation
Dark: card = surface-1 + 1px {colors.border}. Featured/hovered = surface-2 + 1px {colors.input}.
Menus = surface-3. Lifted panels get a subtle white top-edge highlight. Focus = 2px {colors.ring} at 50%.

## 11–12. Signature components
- **Buttons:** padding 8px 14px, {typography.button}. `secondary` = surface-1 + 1px hairline.
  `tertiary` = plain text.
- **Pricing tabs:** pill toggle. Selected = surface-2 lift + {colors.foreground} text.
- **Product screenshot card:** surface-1, {radius.xl}, 24px padding, the hero of every section.
- **Changelog row:** canvas background, 24px vertical padding, 1px hairline bottom rule.
- **Top nav:** 56px, canvas, "Sign in" (secondary) + "Get started" (primary) on the right.
- **App:** 36px list rows, mono IDs, ⌘K command palette, `kbd` hints.

## 16. Responsive
Breakpoints at 1440 / 1280 / 1024 (grid 3 → 2) / 768 (hamburger, pricing accordion) / 480
(single column; display-xl goes from 80px to about 36px). CTAs are at least 40px tall, and touch inputs at least 44px.

## 19. Do / Don't
**Do:** use the surface ladder in order. Pair 600 display with 400 body. Track display type tightly.
Lead with product UI. Use 8px CTAs.
**Don't:** use lavender as a fill or section background. Add a second accent. Add gradients or
spotlight cards. Use pill CTAs. Use #000000.
