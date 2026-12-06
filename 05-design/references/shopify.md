---
name: Shopify (marketing)-inspired reference
kind: design-reference
source: sources/shopify.md
personality: cinematic, editorial, premium, commerce-confident
best-for: commerce and growth products, premium marketing sites, products that sell to merchants or small businesses
default-theme: light
notes: >
  Two tracks: cinematic (black canvas, marketing) and transactional (light/cream, pricing, signup, app).
  Light = transactional, dark = cinematic. The source's cinematic canvas is pure #000000. Kept here
  for fidelity; when adapting, prefer #0a0a0a for app dark mode.

colors:
  light:
    background: "#fbfbf5"          # canvas-cream
    foreground: "#000000"          # ink
    card: "#ffffff"
    card-foreground: "#000000"
    popover: "#ffffff"
    popover-foreground: "#000000"
    primary: "#000000"             # black pill
    primary-foreground: "#ffffff"
    secondary: "#ffffff"           # outline-on-light pill (1px ink border)
    secondary-foreground: "#000000"
    accent: "#f4f4f5"
    accent-foreground: "#000000"
    muted: "#f4f4f5"
    muted-foreground: "#52525b"    # shade-60 (shade-50 #71717a = captions ≥14px)
    destructive: "#b91c1c"
    destructive-foreground: "#ffffff"
    success: "#15803d"
    success-foreground: "#ffffff"
    warning: "#b45309"
    warning-foreground: "#ffffff"
    info: "#1d4ed8"
    info-foreground: "#ffffff"
    border: "#e4e4e7"              # hairline-light
    input: "#a1a1aa"               # shade-40
    ring: "#000000"
    chart-1: "#000000"
    chart-2: "#2f9e6b"
    chart-3: "#71717a"
    chart-4: "#1e2c31"
    chart-5: "#99b3ad"
    sidebar: "#ffffff"
    sidebar-foreground: "#3f3f46"
    sidebar-primary: "#000000"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#f4f4f5"
    sidebar-accent-foreground: "#000000"
    sidebar-border: "#e4e4e7"
    sidebar-ring: "#000000"
    aloe: "#c1fbd4"                # extension: featured tier / growth CTA fill (ink text) — light track only
    aloe-foreground: "#000000"
    pistachio: "#d4f9e0"           # extension: wide feature-band fill
    pistachio-foreground: "#000000"
  dark:
    background: "#000000"          # canvas-night (cinematic)
    foreground: "#ffffff"
    card: "#0a0a0a"                # canvas-night-elevated
    card-foreground: "#ffffff"
    popover: "#1e2c31"             # surface-elevated-dark (teal-shifted)
    popover-foreground: "#ffffff"
    primary: "#ffffff"
    primary-foreground: "#000000"
    secondary: "#000000"           # outline-on-dark pill (2px white border)
    secondary-foreground: "#ffffff"
    accent: "#1e2c31"
    accent-foreground: "#ffffff"
    muted: "#0a0a0a"
    muted-foreground: "#a1a1aa"
    destructive: "#f87171"
    destructive-foreground: "#000000"
    success: "#4ade80"
    success-foreground: "#000000"
    warning: "#fbbf24"
    warning-foreground: "#000000"
    info: "#93c5fd"
    info-foreground: "#000000"
    border: "#1e2c31"              # hairline-dark
    input: "#52525b"
    ring: "#ffffff"
    chart-1: "#ffffff"
    chart-2: "#c1fbd4"
    chart-3: "#9dabad"
    chart-4: "#bdbdca"
    chart-5: "#99b3ad"
    sidebar: "#000000"
    sidebar-foreground: "#bdbdca"
    sidebar-primary: "#ffffff"
    sidebar-primary-foreground: "#000000"
    sidebar-accent: "#1e2c31"
    sidebar-accent-foreground: "#ffffff"
    sidebar-border: "#1e2c31"
    sidebar-ring: "#ffffff"
    aloe: "#c1fbd4"
    aloe-foreground: "#000000"
    pistachio: "#d4f9e0"
    pistachio-foreground: "#000000"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "Helvetica, Arial, sans-serif", package: "@fontsource-variable/inter", license: "OFL", features: "ss03 globally" }
    heading: { family: "Inter Tight", fallback: "Helvetica, Arial, sans-serif", package: "@fontsource-variable/inter-tight", license: "OFL", substitutes: "Neue Haas Grotesk Display at 330", note: "use the thinnest weight (300); never 400+" }
    mono:    { family: "ui-monospace", fallback: "SFMono-Regular, Menlo, monospace", package: "none (system mono)", license: "system" }
  scale-overrides:            # thin display (330) is the brand
    display-xl: { size: 96px, mobile: 56px, weight: 300, line-height: 1.0, tracking: 2.4px }
    display-lg: { size: 70px, mobile: 44px, weight: 300, line-height: 1.0, tracking: 0 }
    display-md: { size: 48px, mobile: 36px, weight: 300, line-height: 1.14, tracking: 0 }
    h1:         { size: 28px, weight: 500, line-height: 1.28, tracking: 0.42px }
    h2:         { size: 24px, weight: 400, line-height: 1.14, tracking: 0.36px }
    h3:         { size: 20px, weight: 500, line-height: 1.4, tracking: 0.3px }
    body-lg:    { size: 18px, weight: 550, line-height: 1.56 }
    body:       { size: 16px, mobile: 16px, weight: 420, line-height: 1.5 }
    caption:    { size: 14px, weight: 500, line-height: 1.49, tracking: 0.28px }
    eyebrow:    { size: 12px, weight: 400, line-height: 1.2, tracking: 0.72px, note: "all caps" }
    button:     { size: 16px, weight: 420, line-height: 1.5 }

radius: { base: 8px, xs: 4px, sm: 5px, md: 8px, lg: 12px, xl: 20px, 2xl: 20px, pill: 9999px, full: 9999px }

spacing:
  unit: 8px
  section-y: { desktop: 128px, mobile: 64px, note: "cinematic 128–192px; transactional 48–64px" }

shadows:
  light:
    xs: "none"
    sm: "0 2px 2px rgb(0 0 0 / 0.1), 0 0 0 1px rgb(0 0 0 / 0.1)"
    md: "0 8px 8px rgb(0 0 0 / 0.1), 0 4px 4px rgb(0 0 0 / 0.1), 0 2px 2px rgb(0 0 0 / 0.1), 0 0 0 1px rgb(0 0 0 / 0.1)"
    lg: "0 25px 50px -12px rgb(0 0 0 / 0.25)"
  dark:
    xs: "none"
    sm: "0 1px 2px rgb(255 255 255 / 0.05), inset 0 1px 0 rgb(255 255 255 / 0.04)"
    md: "0 0 0 1px rgb(255 255 255 / 0.08), 0 1px 3px rgb(0 0 0 / 0.3), 0 5px 10px rgb(0 0 0 / 0.2)"
    lg: "0 0 0 1px rgb(255 255 255 / 0.08), 0 25px 50px -12px rgb(0 0 0 / 0.6)"
---

# Shopify (marketing)-inspired reference

> Full measured spec: [sources/shopify.md](sources/shopify.md).

## 1. Overview
Two parallel tracks that share type and one button vocabulary but **never blend**. The **cinematic**
track: pure-black canvas, full-bleed merchant photography, giant **thin (330)** display headlines, and
one white-outlined pill CTA per band, like a high-end print magazine. The **transactional** track
(pricing, signup, app): white/cream canvas, solid black pills, and **aloe-green** pills for the
featured "Start free trial" tier. Body type is Inter at precise variable weights (420/550). `ss03` is
on everywhere.

## 2. Principles
1. **Choose a track per page.** Cinematic for storytelling, transactional for scanning and acting.
2. **Photography is the decoration.** No gradients, no illustration systems.
3. **One action per band.**

## 3. Color mapping notes
- Light theme = transactional. Dark theme = cinematic.
- `aloe` / `pistachio` (extensions): surface fills on the light track only (featured tier, growth CTA,
  feature bands). Never text colors, never on black pages.
- Zinc shade ladder `#d4d4d8 → #3f3f46`. Pressed primary = `#3f3f46`.
- Cool muted link tones (`#9dabad`, `#9797a2`, `#bdbdca`, `#99b3ad`) for tertiary/footer links on dark.

## 6. Shapes
**Every button is a pill. No exceptions.** Inputs {radius.md} 8px (10px 12px padding). Pricing and feature
cards {radius.lg} 12px. Cinematic photo frames {radius.xl} 20px (often top-only).

## 7. Elevation
Light: a stack of tiny layered shadows gives a soft paper halo (pricing cards). Modal = `0 25px 50px -12px /25%`.
Dark: flat, with an inset top-edge sheen; a hairline plus drop stack only for elevated dark cards.

## 11–12. Signature components
- `button-primary-pill`: black / white text, 12px 24px. `button-outline-on-dark`: 2px white border.
  `button-outline-on-light`: 1px ink border. `button-aloe-pill`: aloe / ink.
- `card-pricing`: white, hairline, 12px, 32px padding. Price in display-md (thin). `card-pricing-featured`
  = aloe fill instead of a colored border.
- `card-photo-frame`: full-bleed photo, no padding, no text over the image.
- `pill-tag-mint` / `pill-tag-shade`: all-caps 12px eyebrow pills.
- Footers match their track (black with cool links, or white with ink).

## 16. Responsive
Display 96 → 70 → 55 → 48 → 36px. Pricing goes 4-up → 2-up (1023) → 1-up (768). Photography crops
toward its subject on mobile. Pills are at least 44px.

## 19. Do / Don't
**Do:** keep the tracks separate. Use thin display weight. Use pills only. Use `ss03` globally.
Keep aloe on light pages.
**Don't:** add a third canvas color. Use display weight 400+. Put aloe behind text or on black. Add
drop shadows on cinematic cards. Use rounded-rectangle buttons.
