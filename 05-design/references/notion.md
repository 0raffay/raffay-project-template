---
name: Notion-inspired reference
kind: design-reference
source: sources/notion.md
personality: warm, quiet-confident, document-like, quietly playful
best-for: knowledge tools, editors, internal tools, content and note apps
default-theme: light
derived: >
  Semantic colors (the source says the marketing chrome has none) and the dark theme (based on
  Notion's app dark mode).

colors:
  light:
    background: "#f6f5f4"          # warm paper canvas
    foreground: "#0d0d0d"          # ink (#000 at ~95%)
    card: "#ffffff"
    card-foreground: "#0d0d0d"
    popover: "#ffffff"
    popover-foreground: "#0d0d0d"
    primary: "#0075de"             # Notion blue: the only structural accent
    primary-foreground: "#ffffff"
    secondary: "#ffffff"           # white pill secondary / utility button
    secondary-foreground: "#0d0d0d"
    accent: "#efeeec"
    accent-foreground: "#0d0d0d"
    muted: "#efeeec"
    muted-foreground: "#615d59"    # stone; ash #a39e98 = placeholders only
    destructive: "#c4403b"
    destructive-foreground: "#ffffff"
    success: "#1a7f37"
    success-foreground: "#ffffff"
    warning: "#dd5b00"             # sticker orange (as fill / icon)
    warning-foreground: "#0d0d0d"
    info: "#0075de"
    info-foreground: "#ffffff"
    border: "#e6e6e6"              # hairline
    input: "#dddddd"
    ring: "#0075de"
    chart-1: "#0075de"
    chart-2: "#2a9d99"             # sticker teal
    chart-3: "#dd5b00"             # sticker orange
    chart-4: "#9b6bd4"             # sticker purple (deepened)
    chart-5: "#e0459f"             # sticker pink (deepened)
    sidebar: "#f6f5f4"
    sidebar-foreground: "#31302e"  # warm charcoal
    sidebar-primary: "#0d0d0d"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#ebeae8"
    sidebar-accent-foreground: "#0d0d0d"
    sidebar-border: "#e6e6e6"
    sidebar-ring: "#0075de"
    brand-night: "#213183"         # extension: the single dark-indigo hero band
    brand-night-foreground: "#ffffff"
  dark:
    background: "#191919"
    foreground: "#e6e6e4"
    card: "#202020"
    card-foreground: "#e6e6e4"
    popover: "#252525"
    popover-foreground: "#e6e6e4"
    primary: "#4a9be8"
    primary-foreground: "#191919"
    secondary: "#2a2a2a"
    secondary-foreground: "#e6e6e4"
    accent: "#2c2c2c"
    accent-foreground: "#e6e6e4"
    muted: "#252525"
    muted-foreground: "#9b9b9b"
    destructive: "#e06b67"
    destructive-foreground: "#191919"
    success: "#4dab9a"
    success-foreground: "#191919"
    warning: "#ffa344"
    warning-foreground: "#191919"
    info: "#529cca"
    info-foreground: "#191919"
    border: "#2f2f2f"
    input: "#3f3f3f"
    ring: "#4a9be8"
    chart-1: "#62aef0"
    chart-2: "#4dc4bf"
    chart-3: "#ffa344"
    chart-4: "#d6b6f6"
    chart-5: "#ff64c8"
    sidebar: "#202020"
    sidebar-foreground: "#a5a5a3"
    sidebar-primary: "#e6e6e4"
    sidebar-primary-foreground: "#191919"
    sidebar-accent: "#2c2c2c"
    sidebar-accent-foreground: "#e6e6e4"
    sidebar-border: "#2a2a2a"
    sidebar-ring: "#4a9be8"
    brand-night: "#213183"
    brand-night-foreground: "#ffffff"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "-apple-system, system-ui, Segoe UI, Helvetica, Arial, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "NotionInter", features: "lnum, locl" }
    heading: { family: "Inter", fallback: "-apple-system, system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL" }
    mono:    { family: "JetBrains Mono", fallback: "SFMono-Regular, Menlo, Consolas, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL" }
  scale-overrides:            # heavy 700 headlines, tight tracking; apply tracking explicitly (Inter is looser)
    display-xl: { size: 64px, mobile: 40px, weight: 700, line-height: 1.0, tracking: -2.125px }
    display-lg: { size: 54px, mobile: 36px, weight: 700, line-height: 1.04, tracking: -1.875px }
    display-md: { size: 40px, mobile: 30px, weight: 700, line-height: 1.1, tracking: -1px }
    h1:         { size: 26px, weight: 700, line-height: 1.23, tracking: -0.625px }
    h2:         { size: 22px, weight: 700, line-height: 1.27, tracking: -0.25px }
    h3:         { size: 20px, weight: 600, line-height: 1.4, tracking: -0.125px }
    body-lg:    { size: 16px, line-height: 1.5 }
    body:       { size: 15px, line-height: 1.33 }
    button:     { size: 16px, weight: 500, line-height: 1.5 }
    caption:    { size: 14px, line-height: 1.43 }
    eyebrow:    { size: 12px, weight: 600, line-height: 1.33, tracking: 0.125px }

radius: { base: 8px, xs: 4px, sm: 5px, md: 8px, lg: 12px, xl: 16px, 2xl: 16px, pill: 9999px, full: 9999px }

spacing:
  unit: 8px

shadows:
  light:
    xs: "none"
    sm: "0 0.175px 1.041px rgb(0 0 0 / 0.01), 0 0.8px 2.925px rgb(0 0 0 / 0.02), 0 2.025px 7.847px rgb(0 0 0 / 0.027), 0 4px 18px rgb(0 0 0 / 0.04)"
    md: "0 0.175px 1.041px rgb(0 0 0 / 0.01), 0 0.8px 2.925px rgb(0 0 0 / 0.02), 0 2.025px 7.847px rgb(0 0 0 / 0.027), 0 4px 18px rgb(0 0 0 / 0.04)"
    lg: "0 1px 3px rgb(0 0 0 / 0.01), 0 3px 7px rgb(0 0 0 / 0.02), 0 7px 15px rgb(0 0 0 / 0.02), 0 14px 28px rgb(0 0 0 / 0.04), 0 23px 52px rgb(0 0 0 / 0.05)"
  dark:
    xs: "0 0 0 1px rgb(255 255 255 / 0.06)"
    sm: "0 0 0 1px rgb(255 255 255 / 0.06), 0 2px 4px rgb(0 0 0 / 0.3)"
    md: "0 0 0 1px rgb(255 255 255 / 0.08), 0 9px 24px rgb(0 0 0 / 0.5)"
    lg: "0 0 0 1px rgb(255 255 255 / 0.08), 0 23px 52px rgb(0 0 0 / 0.6)"
---

# Notion-inspired reference

> Full measured spec: [sources/notion.md](sources/notion.md).

## 1. Overview
**A well-organized desk in good daylight.** The canvas is a warm paper off-white (`#f6f5f4`), not
clinical white, so long pages feel like documents. Ink is near-black in heavy, tightly tracked
headlines. Everything is greys and blacks except **one dependable blue (`#0075de`)** for the primary
CTA and links. Personality comes from a **decorative sticker palette** (sky, purple, pink, orange,
teal, green, brown) used only in illustrations, app-icon stickers and category dots. The one dark
moment is a deep indigo "night" hero band (`#213183`).

## 2. Principles
1. **Restraint plus one splash of joy.** A monochrome-plus-blue interface, with cheerful illustration.
2. **Document calm.** Whitespace groups things. Hairlines over frames. Body line-height 1.5.
3. **Heavy headline, calm body.** The 700/400 contrast is the main expressive lever.

## 3. Color mapping notes
- `primary` is the only color that ever paints an action. Pressed `#005bab`.
- The sticker palette is **not tokens**: keep it as illustration data. It may tint category dots and
  illustration header bands.
- `brand-night` (extension): used once per page, for the hero.
- Semantic colors are derived (not in the source). Keep them small: icons, dots, inline errors.

## 6. Shapes
**Marketing CTAs are pills.** Utility/nav buttons {radius.md} 8px, padding 4px 14px. Inputs
{radius.xs} 4px (never pill), padding 6px. Menu items and status pills {radius.sm} 5px. Cards
{radius.lg} 12px. Large containers and image wells {radius.xl} 16px.

## 7. Elevation
"Barely there": most cards rely on a hairline alone. Raised cards get a 4-stop near-transparent stack.
Modals and popovers get a 5-stop stack ending at `0 23px 52px rgb(0 0 0 / 0.05)`. Press feedback is
`scale(0.9)` on marketing buttons.

## 11–12. Signature components
- `button-primary` (blue pill), `button-secondary` (white pill + soft shadow), `button-utility` (white,
  8px, hairline).
- `feature-card`: white, 12px, 24px padding, often topped by a sticker-colored illustration band.
- `pricing-plan-card-featured`: lifted by the warm canvas tint, **not** a colored border.
- `badge-pill`: white, blue text, 12px/600, pill, 4px 8px.
- App: cream sidebar, hover-revealed controls (drag handle, "+"), callouts, borderless database tables.

## 16. Responsive
1440+ wide. 1080–1300 desktop 3-up. 768–840 2-up. ≤600 single column with a hamburger and full-width CTAs.

## 19. Do / Don't
**Do:** keep the warm canvas. Put white cards and fields on it. Keep the sticker palette decorative.
Make headlines heavy with explicit tracking. Use pill CTAs and 8px utility buttons.
**Don't:** paint CTAs in sticker colors. Add a second structural accent. Use pill inputs. Use heavy
shadows or heavy body weights. Put full pages on clinical white.
