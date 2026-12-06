---
name: Stripe-inspired reference
kind: design-reference
source: sources/stripe.md
personality: polished, trustworthy, editorial, financial
best-for: fintech, payments, B2B SaaS, marketing sites that must earn trust
default-theme: light
derived: dark theme (built from brand-dark-900 #1c1e54 and the navy dashboard track)

colors:
  light:
    background: "#ffffff"
    foreground: "#0d253d"          # ink: deep navy, never black
    card: "#ffffff"
    card-foreground: "#0d253d"
    popover: "#ffffff"
    popover-foreground: "#0d253d"
    primary: "#533afd"             # indigo
    primary-foreground: "#ffffff"
    secondary: "#ffffff"           # outline secondary: indigo text + 1px indigo border
    secondary-foreground: "#533afd"
    accent: "#f6f9fc"              # canvas-soft
    accent-foreground: "#0d253d"
    muted: "#f6f9fc"
    muted-foreground: "#61718a"    # ink-mute-2 (ink-mute #64748d is 4.49:1 on muted)
    destructive: "#c8102e"
    destructive-foreground: "#ffffff"
    success: "#16794a"
    success-foreground: "#ffffff"
    warning: "#9b6829"             # lemon (deep)
    warning-foreground: "#ffffff"
    info: "#4434d4"                # primary-deep
    info-foreground: "#ffffff"
    border: "#e3e8ee"              # hairline
    input: "#a8c3de"               # hairline-input
    ring: "#533afd"
    chart-1: "#533afd"
    chart-2: "#ea2261"             # ruby
    chart-3: "#665efd"             # primary-soft
    chart-4: "#f96bee"             # magenta
    chart-5: "#9b6829"
    sidebar: "#f6f9fc"
    sidebar-foreground: "#273951"  # ink-secondary
    sidebar-primary: "#533afd"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#e9eef5"
    sidebar-accent-foreground: "#0d253d"
    sidebar-border: "#e3e8ee"
    sidebar-ring: "#533afd"
    brand-deep: "#1c1e54"          # extension: featured pricing tier, dark dashboard track, button-on-dark
    brand-deep-foreground: "#ffffff"
    brand-cream: "#f5e9d4"         # extension: warm feature-band interlude
    brand-cream-foreground: "#0d253d"
  dark:
    background: "#0f1033"
    foreground: "#f6f9fc"
    card: "#16184a"
    card-foreground: "#f6f9fc"
    popover: "#1c1e54"
    popover-foreground: "#f6f9fc"
    primary: "#665efd"
    primary-foreground: "#ffffff"
    secondary: "#16184a"
    secondary-foreground: "#b9b9f9"
    accent: "#22256a"
    accent-foreground: "#f6f9fc"
    muted: "#16184a"
    muted-foreground: "#a9b4c8"
    destructive: "#ff6b8f"
    destructive-foreground: "#0f1033"
    success: "#3ccf8e"
    success-foreground: "#0f1033"
    warning: "#f0b45a"
    warning-foreground: "#0f1033"
    info: "#8f88ff"
    info-foreground: "#0f1033"
    border: "#262a6b"
    input: "#3b3f85"
    ring: "#8f88ff"
    chart-1: "#8f88ff"
    chart-2: "#ff5c8a"
    chart-3: "#b9b9f9"
    chart-4: "#f96bee"
    chart-5: "#f0b45a"
    sidebar: "#0b0c28"
    sidebar-foreground: "#a9b4c8"
    sidebar-primary: "#8f88ff"
    sidebar-primary-foreground: "#0f1033"
    sidebar-accent: "#16184a"
    sidebar-accent-foreground: "#f6f9fc"
    sidebar-border: "#16184a"
    sidebar-ring: "#8f88ff"
    brand-deep: "#1c1e54"
    brand-deep-foreground: "#ffffff"
    brand-cream: "#3a3226"
    brand-cream-foreground: "#f5e9d4"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "SF Pro Display, system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "Söhne", features: "ss01 globally; tnum on money/numbers" }
    heading: { family: "Inter", fallback: "SF Pro Display, system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL" }
    mono:    { family: "Source Code Pro", fallback: "ui-monospace, Menlo, monospace", package: "@fontsource-variable/source-code-pro", license: "OFL" }
  scale-overrides:            # thin weight (300) is the brand
    display-xl: { size: 56px, mobile: 36px, weight: 300, line-height: 1.03, tracking: -1.4px }
    display-lg: { size: 48px, mobile: 32px, weight: 300, line-height: 1.15, tracking: -0.96px }
    display-md: { size: 32px, mobile: 26px, weight: 300, line-height: 1.1, tracking: -0.64px }
    h1:         { size: 26px, weight: 300, line-height: 1.12, tracking: -0.26px }
    h2:         { size: 22px, weight: 300, line-height: 1.1, tracking: -0.22px }
    h3:         { size: 18px, weight: 400, line-height: 1.4 }       # raised to 400 for app legibility
    body-lg:    { size: 16px, weight: 300, line-height: 1.4 }
    body:       { size: 15px, weight: 400, line-height: 1.4 }       # source 300; 400 used in app UI for legibility
    numeric:    { size: 14px, weight: 300, line-height: 1.4, tracking: -0.42px, note: "tnum" }
    button:     { size: 16px, weight: 400, line-height: 1.0 }
    caption:    { size: 13px, weight: 400, line-height: 1.4, tracking: -0.39px }
    eyebrow:    { size: 10px, weight: 400, line-height: 1.15, tracking: 0.1px, note: "all caps" }

radius: { base: 6px, xs: 4px, sm: 6px, md: 8px, lg: 12px, xl: 16px, 2xl: 16px, pill: 9999px, full: 9999px }

spacing:
  section-y: { desktop: 96px, mobile: 64px }

shadows:
  light:
    xs: "0 1px 3px rgb(0 55 112 / 0.08)"
    sm: "0 1px 3px rgb(0 55 112 / 0.08)"
    md: "0 8px 24px rgb(0 55 112 / 0.08), 0 2px 6px rgb(0 55 112 / 0.04)"
    lg: "0 30px 60px -12px rgb(50 50 93 / 0.25), 0 18px 36px -18px rgb(0 0 0 / 0.3)"
  dark:
    xs: "none"
    sm: "0 1px 3px rgb(0 0 0 / 0.4)"
    md: "0 8px 24px rgb(0 0 0 / 0.5)"
    lg: "0 30px 60px -12px rgb(0 0 0 / 0.6)"
---

# Stripe-inspired reference

> Full measured spec: [sources/stripe.md](sources/stripe.md).

## 1. Overview
It opens with a **gradient mesh**: pastel cream, sherbet orange, lavender, electric indigo and ruby
washed across the top third of every marketing page. Type and product mockups float over it on white.
Below, feature bands sit on cool `#f6f9fc` or warm cream `#f5e9d4`. Two color roles: **indigo
`#533afd`** for one filled pill CTA per band, and **deep navy `#0d253d`** for all text, plus
`#1c1e54` for dashboard mockups and the featured pricing tier. Display type is **thin (300)** with
negative tracking, and every money/number cell uses tabular figures.

## 2. Principles
1. **Show the actual product.** Every feature is paired with a composited dashboard/IDE mockup.
2. **Calm UI, vivid backdrop.** Color lives in the mesh. Controls stay indigo, navy and white.
3. **Financial precision.** `tnum` on all numbers. Exact alignment.

## 3. Color mapping notes
- One filled `primary` pill per band. `secondary` = white with an indigo outline.
- Indigo is never body-text color. Links use primary without an underline.
- `brand-deep` (extension): featured pricing tier, dark dashboard surfaces, `button-on-dark`.
- `brand-cream` (extension): warm interlude feature cards.
- Ruby `#ea2261`, magenta `#f96bee` and lemon are mesh stops and chart accents, **never buttons**.
- The mesh is an SVG/image asset, not a CSS gradient token.

## 6. Shapes
**All buttons are pills**, tight 8px 16px padding. Inputs {radius.sm} 6px. Alerts and compact cards
{radius.md} 8px. Feature and pricing cards {radius.lg} 12px. Dashboard mockup chrome {radius.xl} 16px.

## 7. Elevation
Cool, blue-tinted shadows (`rgba(0,55,112,…)`): level 1 for card lift, level 2 for floating panels and
mockups. The mesh itself is the main source of depth.

## 11–12. Signature components
- `button-primary-pill`: indigo, white 16px/400, padding 8px 16px. Pressed `#2e2b8c`.
- `card-pricing-featured`: `brand-deep` fill, white text. Standard tiers are white + hairline, 32px padding.
- `card-dashboard-mockup`: white, 12px, level-2 shadow, `tnum` body, nested IDE + table + chart panels.
- `text-input`: white, 1px `#a8c3de`, 6px radius, 8px 12px padding. Focus border = indigo.
- `pill-tag-soft`: `#b9b9f9` fill, `#4434d4` text, all-caps 10px.

## 16. Responsive
Display 56 → 48 → 32 → 26 → 22px. Pricing goes 4-up → 2-up (1024) → 1-up (768). Mockups simplify to
a single panel on mobile. The mesh re-tiles on mobile.

## 19. Do / Don't
**Do:** use a mesh on every marketing hero. Thin display with negative tracking. `tnum` for money.
`ss01` globally. One filled CTA per band.
**Don't:** use display above weight 300. Add accents outside the mesh stops. Use indigo as body text.
Pad buttons below 8px 16px. Use rectangular buttons.
