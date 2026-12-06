---
name: Airbnb-inspired reference
kind: design-reference
source: sources/airbnb.md
personality: generous, friendly, human, photography-led
best-for: consumer marketplaces, booking, listings, travel, local services
default-theme: light
derived: dark theme (Airbnb ships no dark mode on the web)
notes: >
  Rausch #ff385c with white text is 3.5:1 and fails AA at button sizes. Primary uses Airbnb's own
  pressed tone #e00b41 (4.9:1). Rausch is kept as the extension `brand` for the logo, the search orb,
  the saved-heart and large/decorative use.

colors:
  light:
    background: "#ffffff"
    foreground: "#222222"          # ink: never pure black
    card: "#ffffff"
    card-foreground: "#222222"
    popover: "#ffffff"
    popover-foreground: "#222222"
    primary: "#e00b41"
    primary-foreground: "#ffffff"
    secondary: "#ffffff"           # white + 1px ink outline ("Save", "Cancel")
    secondary-foreground: "#222222"
    accent: "#f7f7f7"              # surface-soft
    accent-foreground: "#222222"
    muted: "#f2f2f2"               # surface-strong
    muted-foreground: "#6a6a6a"
    destructive: "#c13515"         # error text
    destructive-foreground: "#ffffff"
    success: "#008a05"
    success-foreground: "#ffffff"
    warning: "#c45500"
    warning-foreground: "#ffffff"
    info: "#1f6fe0"
    info-foreground: "#ffffff"
    border: "#dddddd"              # hairline
    input: "#c1c1c1"               # border-strong; focus = 2px ink
    ring: "#222222"                # focus is ink, not coral
    chart-1: "#e00b41"
    chart-2: "#00a699"
    chart-3: "#fc642d"
    chart-4: "#460479"             # luxe purple
    chart-5: "#929292"
    sidebar: "#ffffff"
    sidebar-foreground: "#3f3f3f"
    sidebar-primary: "#222222"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#f7f7f7"
    sidebar-accent-foreground: "#222222"
    sidebar-border: "#ebebeb"
    sidebar-ring: "#222222"
    brand: "#ff385c"               # extension: Rausch
    brand-foreground: "#ffffff"
  dark:
    background: "#141414"
    foreground: "#f2f2f2"
    card: "#1c1c1c"
    card-foreground: "#f2f2f2"
    popover: "#242424"
    popover-foreground: "#f2f2f2"
    primary: "#e00b41"
    primary-foreground: "#ffffff"
    secondary: "#141414"
    secondary-foreground: "#f2f2f2"
    accent: "#262626"
    accent-foreground: "#f2f2f2"
    muted: "#242424"
    muted-foreground: "#a3a3a3"
    destructive: "#ff6b4a"
    destructive-foreground: "#141414"
    success: "#3ec46d"
    success-foreground: "#141414"
    warning: "#ffb400"
    warning-foreground: "#141414"
    info: "#6aa6ff"
    info-foreground: "#141414"
    border: "#333333"
    input: "#5c5c5c"
    ring: "#f2f2f2"
    chart-1: "#ff5a75"
    chart-2: "#2dd4bf"
    chart-3: "#ff8a5c"
    chart-4: "#b57ce8"
    chart-5: "#a3a3a3"
    sidebar: "#141414"
    sidebar-foreground: "#d4d4d4"
    sidebar-primary: "#f2f2f2"
    sidebar-primary-foreground: "#141414"
    sidebar-accent: "#262626"
    sidebar-accent-foreground: "#f2f2f2"
    sidebar-border: "#262626"
    sidebar-ring: "#f2f2f2"
    brand: "#ff5a75"
    brand-foreground: "#141414"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "Circular, -apple-system, system-ui, Roboto, Helvetica Neue, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "Airbnb Cereal VF", note: "reduce display line-height ~2%" }
    heading: { family: "Inter", fallback: "-apple-system, system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL" }
    mono:    { family: "JetBrains Mono", fallback: "ui-monospace, Menlo, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL" }
  scale-overrides:            # modest weights: photography carries the visual weight
    display-xl: { size: 28px, mobile: 24px, weight: 700, line-height: 1.43, tracking: 0, note: "homepage h1 is deliberately small" }
    display-md: { size: 21px, weight: 700, line-height: 1.43 }
    h1:         { size: 22px, weight: 500, line-height: 1.18, tracking: -0.44px }   # listing title
    h2:         { size: 20px, weight: 600, line-height: 1.2, tracking: -0.18px }
    h3:         { size: 16px, weight: 600, line-height: 1.25 }
    body:       { size: 16px, mobile: 16px, line-height: 1.5 }
    body-sm:    { size: 14px, line-height: 1.43 }
    label:      { size: 14px, weight: 500, line-height: 1.29 }
    caption:    { size: 13px, line-height: 1.23 }
    button:     { size: 16px, weight: 500, line-height: 1.25 }
    numeric:    { size: 64px, mobile: 48px, weight: 700, line-height: 1.1, tracking: -1px, note: "rating display: the one loud type moment" }

radius: { base: 8px, xs: 4px, sm: 8px, md: 8px, lg: 14px, xl: 32px, 2xl: 32px, pill: 9999px, full: 9999px }

spacing:
  section-y: { desktop: 64px, mobile: 48px }

layout:
  topbar-height: 80px
  mobile-bottom-nav: true

shadows:
  light:
    xs: "none"
    sm: "0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.1)"
    md: "0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.1)"
    lg: "0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.1)"
  dark:
    xs: "none"
    sm: "0 0 0 1px rgb(255 255 255 / 0.06), 0 4px 8px rgb(0 0 0 / 0.5)"
    md: "0 0 0 1px rgb(255 255 255 / 0.06), 0 4px 8px rgb(0 0 0 / 0.5)"
    lg: "0 0 0 1px rgb(255 255 255 / 0.06), 0 8px 16px rgb(0 0 0 / 0.6)"
---

# Airbnb-inspired reference

> Full measured spec: [sources/airbnb.md](sources/airbnb.md).

## 1. Overview
A generous, photography-led marketplace: pure white canvas, `#222222` ink, and **one voltage of
Rausch** for the primary CTA, the search orb, the saved heart and the wordmark. Most pages are 90% white
and ink with one or two coral moments. Type weights are **modest** (the homepage h1 is only 28px/700)
because photos carry the visual weight. Everything interactive is rounded. The system has exactly
**one shadow tier**.

## 2. Principles
1. **Photos first.** Listings lead with a photo. Type stays modest.
2. **One coral moment per view.** Everything else is ink and white.
3. **Dense marketplace, open hero.** 64px between bands, but only 16px between cards.

## 3. Color mapping notes
- Primary CTA ("Reserve", "Continue") in `primary`. The search orb, heart and logo use `brand`.
- Focus and selection use **ink**: inputs focus to a 2px ink border with no glow. Selected date = ink circle.
- Star ratings are ink, never yellow.
- Luxe purple `#460479` and Plus magenta `#92174d` are sub-brand only. Don't use them in the main product.
- Scrim: black at 50%.

## 6. Shapes
Buttons {radius.sm} 8px (48px tall, 14px 24px padding). Property cards and images {radius.lg} 14px.
Category strip {radius.xl} 32px. Search bar, orb, heart, badges and date cells are full pills or circles.

## 7. Elevation
Flat on 95% of surfaces. A single shadow tier (`0 0 0 1px /2%, 0 2px 6px /4%, 0 4px 8px /10%`) is used for
the search bar at rest, cards on hover, dropdowns, and the "Guest favorite" badge. Depth otherwise comes from photos.

## 11–12. Signature components
- `search-bar-pill`: 64px tall, white, hairline dividers into Where / When / Who segments, a 48px Rausch orb at the end.
- `property-card`: 1:1 photo (14px clip, carousel dots, "Guest favorite" badge top-left, heart
  top-right) → title 16/600 → muted meta → "**$X** night".
- `reservation-card`: sticky right rail, hairline + shadow, 24px padding, price, date and guest
  pickers, full-width Reserve. On mobile it becomes a sticky bottom bar.
- `top-nav`: 80px. Product tabs with 32px illustrated icons, active = 2px ink underline, "NEW" pills.
- `text-input`: 56px tall, 8px radius, label above, 2px ink border on focus.
- `date-picker-day`: 40px circle. Selected = ink. Range = `accent` lozenge.

## 16. Responsive
<744 mobile: hamburger, a single search pill opening a full-screen overlay, 1-up cards, reservation
becomes a bottom bar. 744–1128: 2-up. 1128–1440: 4-up. Wide caps at 1440 (listings) / 1280 (editorial).
Reduce columns, never reflow rows. Primary CTAs are at least 48px.

## 19. Do / Don't
**Do:** lead with photos. Keep coral to one moment. Use ink for focus, selection and stars. Use a single shadow tier.
**Don't:** border photo cards. Use coral for text links or large fills. Use heavy display type.
Introduce sub-brand colors in the main product.
