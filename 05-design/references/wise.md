---
name: Wise-inspired reference
kind: design-reference
source: sources/wise.md
personality: bold, plain-spoken, friendly, calm (like a Scandinavian magazine)
best-for: consumer fintech, money and payments, onboarding-heavy products, non-technical audiences
default-theme: light
derived: dark theme (built from the source's polarity-flipped ink cards and hero)
notes: >
  Lime #9fe870 is a FILL (with ink text). Never use it as text on white. Success uses positive-deep
  #054d28 because positive #2ead4b fails AA as text; lime is not used as a success color because it
  is the CTA color.

colors:
  light:
    background: "#ffffff"
    foreground: "#0e0f0c"          # ink with an olive warmth
    card: "#ffffff"
    card-foreground: "#0e0f0c"
    popover: "#ffffff"
    popover-foreground: "#0e0f0c"
    primary: "#9fe870"             # Wise green
    primary-foreground: "#0e0f0c"
    secondary: "#e8ebe6"           # sage: secondary button and hero canvas
    secondary-foreground: "#0e0f0c"
    accent: "#e2f6d5"              # primary-pale
    accent-foreground: "#163300"
    muted: "#e8ebe6"
    muted-foreground: "#454745"    # body; mute #868685 = placeholder/fine print only
    destructive: "#d03238"
    destructive-foreground: "#ffffff"
    success: "#054d28"
    success-foreground: "#ffffff"
    warning: "#ffd11a"
    warning-foreground: "#4a3b1c"
    info: "#1d63c7"
    info-foreground: "#ffffff"
    border: "#e8ebe6"
    input: "#0e0f0c"               # inputs have a 1px ink border
    ring: "#163300"
    chart-1: "#163300"
    chart-2: "#2ead4b"
    chart-3: "#38c8ff"
    chart-4: "#ffc091"
    chart-5: "#b86700"
    sidebar: "#ffffff"
    sidebar-foreground: "#454745"
    sidebar-primary: "#9fe870"
    sidebar-primary-foreground: "#0e0f0c"
    sidebar-accent: "#e8ebe6"
    sidebar-accent-foreground: "#0e0f0c"
    sidebar-border: "#e8ebe6"
    sidebar-ring: "#163300"
    brand-ink: "#0e0f0c"           # extension: polarity-flipped hero / promo cards / footer with lime text
    brand-ink-foreground: "#9fe870"
  dark:
    background: "#0e0f0c"
    foreground: "#f1f3ee"
    card: "#171915"
    card-foreground: "#f1f3ee"
    popover: "#20231d"
    popover-foreground: "#f1f3ee"
    primary: "#9fe870"
    primary-foreground: "#0e0f0c"
    secondary: "#20231d"
    secondary-foreground: "#f1f3ee"
    accent: "#1c2b14"
    accent-foreground: "#cdffad"
    muted: "#1a1c17"
    muted-foreground: "#a7aba3"
    destructive: "#ff7b6b"
    destructive-foreground: "#0e0f0c"
    success: "#2ead4b"
    success-foreground: "#0e0f0c"
    warning: "#ffd11a"
    warning-foreground: "#0e0f0c"
    info: "#6fb2ff"
    info-foreground: "#0e0f0c"
    border: "#2a2d26"
    input: "#868685"
    ring: "#9fe870"
    chart-1: "#9fe870"
    chart-2: "#2ead4b"
    chart-3: "#38c8ff"
    chart-4: "#ffc091"
    chart-5: "#ffd11a"
    sidebar: "#0e0f0c"
    sidebar-foreground: "#c4c8c0"
    sidebar-primary: "#9fe870"
    sidebar-primary-foreground: "#0e0f0c"
    sidebar-accent: "#20231d"
    sidebar-accent-foreground: "#f1f3ee"
    sidebar-border: "#20231d"
    sidebar-ring: "#9fe870"
    brand-ink: "#e8ebe6"
    brand-ink-foreground: "#163300"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "Helvetica, Arial, sans-serif", package: "@fontsource-variable/inter", license: "OFL", features: "calt" }
    heading: { family: "Inter", fallback: "Manrope, Helvetica, Arial, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "Wise Sans 900 (or Manrope 800–900)" }
    mono:    { family: "JetBrains Mono", fallback: "ui-monospace, Menlo, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL" }
  scale-overrides:            # 900 for brand moments, 600 for everything else
    display-xl: { size: 96px, mobile: 52px, weight: 900, line-height: 0.85, tracking: 0, note: "mega hero 126px on the largest heroes" }
    display-lg: { size: 64px, mobile: 40px, weight: 900, line-height: 0.85, tracking: 0 }
    display-md: { size: 40px, mobile: 32px, weight: 900, line-height: 0.85, tracking: 0 }
    h1:         { size: 32px, mobile: 26px, weight: 600, line-height: 1.2, tracking: -0.96px }
    h2:         { size: 24px, weight: 600, line-height: 1.3, tracking: -0.48px }
    lead:       { size: 20px, weight: 400, line-height: 1.5 }
    body:       { size: 16px, mobile: 16px, line-height: 1.5 }
    body-sm:    { size: 14px, line-height: 1.43 }
    label:      { size: 14px, weight: 600, line-height: 1.43 }
    button:     { size: 16px, weight: 600, line-height: 1.5 }
    numeric:    { size: 40px, mobile: 32px, weight: 900, line-height: 1.0 }

radius: { base: 12px, xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, 2xl: 24px, pill: 9999px, full: 9999px }

spacing:
  section-y: { desktop: 48px, mobile: 32px }

shadows:
  light:
    xs: "none"
    sm: "none"
    md: "0 0 0 1px #0e0f0c"
    lg: "0 16px 40px -12px rgb(14 15 12 / 0.18)"
  dark:
    xs: "none"
    sm: "none"
    md: "0 0 0 1px #868685"
    lg: "0 16px 40px -12px rgb(0 0 0 / 0.6)"
---

# Wise-inspired reference

> Full measured spec: [sources/wise.md](sources/wise.md).

## 1. Overview
A single signature pairing: **vivid lime `#9fe870`** CTAs on a **pale sage canvas `#e8ebe6`**, with
warm near-black ink `#0e0f0c`. It reads more like a calm magazine than a bank: generous whitespace,
large 24px-rounded cards, and an unusually **heavy (900) display face** on every hero, paired with
Inter 600 for sub-displays. The signature component is the currency-converter card in the hero.

## 2. Principles
1. **Say it plainly.** Short headlines, real numbers, no jargon.
2. **Soft and friendly.** No sharp corners anywhere. 24px is the canonical radius.
3. **Surface contrast is elevation.** White cards on sage, with no shadows.

## 3. Color mapping notes
- Lime on every primary CTA. Hover/active `#cdffad`. Neutral fill `#c5edab`. Pale tint `#e2f6d5`
  (soft badges).
- Sage is both `secondary` (secondary button) and `muted` (hero band and section canvas).
- `brand-ink` (extension): polarity-flipped hero, promo cards and footer, with lime text on ink.
- Full semantic families: positive (`#2ead4b` / deep `#054d28`), warning (`#ffd11a` / deep `#b86700` /
  content `#4a3b1c`), negative (`#d03238` / deep `#a72027` / bg `#320707`).
- Tertiary illustration accents: peach `#ffc091`, sky `#38c8ff` (charts and illustrations only).

## 6. Shapes
**Buttons and cards: {radius.xl} 24px** (a rounded rectangle, not a full pill). Mid cards {radius.lg} 16px.
Inputs {radius.md} 12px. Small badges {radius.sm} 8px. Status pills and icon containers are full.

## 7. Elevation
Level 0 flat. Level 1 = 1px ink border (outline tertiary button, inputs, converter card). Level 2 = a
white card on sage. No drop shadows in marketing.

## 11–12. Signature components
- `button-primary`: lime, ink text 16/600, padding 12px 24px (48px tall), 24px radius.
  `button-secondary`: sage. `button-tertiary`: white + 1px ink border.
- `currency-converter-card`: white, 1px ink border, 24px radius, 24px padding, from/to amount inputs
  with flag currency selectors.
- `card-feature-dark`: ink fill + lime text for promotional moments.
- `badge-positive`: pale green + positive-deep text, pill. `badge-negative`: `#320707` + white.
- `footer`: ink band with sage text.

## 16. Responsive
<768: the hero stacks with the converter full-width below the headline, 1-up. 768–1023: 2-up. ≥1024:
split hero. Buttons are about 48px tall.

## 19. Do / Don't
**Do:** put lime on every primary CTA. Use 900-weight heroes. Use 24px buttons and cards. Use sage →
white surface contrast. Use the full semantic palette for status.
**Don't:** add a second brand accent. Use hero weights below 900. Use sharp-cornered CTAs. Put lime on a
green background. Use lime as a success color.
