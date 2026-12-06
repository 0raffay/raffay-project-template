---
name: Shopify Polaris-inspired reference
kind: design-reference
personality: practical, dense, merchant-grade, dependable
best-for: admin panels, back-office tools, SMB dashboards, CRUD-heavy apps, CRMs
default-theme: light
derived: dark theme (based on Polaris' dark direction; approximate)
notes: >
  Includes the extension token `magic` (purple) used only to mark AI-generated content and AI actions,
  a useful pattern for products with AI features.

colors:
  light:
    background: "#f1f1f1"
    foreground: "#303030"
    card: "#ffffff"
    card-foreground: "#303030"
    popover: "#ffffff"
    popover-foreground: "#303030"
    primary: "#303030"
    primary-foreground: "#ffffff"
    secondary: "#e3e3e3"
    secondary-foreground: "#303030"
    accent: "#f7f7f7"
    accent-foreground: "#303030"
    muted: "#f7f7f7"
    muted-foreground: "#616161"
    destructive: "#c70a24"
    destructive-foreground: "#ffffff"
    success: "#29845a"
    success-foreground: "#ffffff"
    warning: "#ffb800"
    warning-foreground: "#303030"
    info: "#005bd3"
    info-foreground: "#ffffff"
    border: "#e3e3e3"
    input: "#8a8a8a"
    ring: "#005bd3"
    chart-1: "#2c6ecb"
    chart-2: "#47c1bf"
    chart-3: "#9c6ade"
    chart-4: "#f49342"
    chart-5: "#de3618"
    sidebar: "#ebebeb"
    sidebar-foreground: "#303030"
    sidebar-primary: "#303030"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#fafafa"
    sidebar-accent-foreground: "#303030"
    sidebar-border: "#e3e3e3"
    sidebar-ring: "#005bd3"
    magic: "#8051ff"                       # extension: AI features only
    magic-foreground: "#ffffff"
  dark:
    background: "#1a1a1a"
    foreground: "#e3e3e3"
    card: "#262626"
    card-foreground: "#e3e3e3"
    popover: "#303030"
    popover-foreground: "#e3e3e3"
    primary: "#e3e3e3"
    primary-foreground: "#1a1a1a"
    secondary: "#3a3a3a"
    secondary-foreground: "#e3e3e3"
    accent: "#333333"
    accent-foreground: "#e3e3e3"
    muted: "#2a2a2a"
    muted-foreground: "#b5b5b5"
    destructive: "#ff6b6b"
    destructive-foreground: "#1a1a1a"
    success: "#4ec98a"
    success-foreground: "#1a1a1a"
    warning: "#ffc94d"
    warning-foreground: "#1a1a1a"
    info: "#63a9ff"
    info-foreground: "#1a1a1a"
    border: "#3d3d3d"
    input: "#7a7a7a"
    ring: "#4b9eff"
    chart-1: "#5e9bff"
    chart-2: "#5fd6d3"
    chart-3: "#b48cf0"
    chart-4: "#ffa766"
    chart-5: "#ff6b52"
    sidebar: "#141414"
    sidebar-foreground: "#cccccc"
    sidebar-primary: "#e3e3e3"
    sidebar-primary-foreground: "#1a1a1a"
    sidebar-accent: "#262626"
    sidebar-accent-foreground: "#ffffff"
    sidebar-border: "#262626"
    sidebar-ring: "#4b9eff"
    magic: "#9d7bff"
    magic-foreground: "#1a1a1a"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "-apple-system, BlinkMacSystemFont, San Francisco, Segoe UI, Roboto, sans-serif", package: "@fontsource-variable/inter", license: "OFL" }
    heading: { family: "Inter", fallback: "-apple-system, system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL" }
    mono:    { family: "JetBrains Mono", fallback: "ui-monospace, SFMono-Regular, Consolas, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL" }
  scale-overrides:
    h1:       { size: 20px, mobile: 20px, weight: 700, line-height: 1.2, tracking: -0.01em }
    h2:       { size: 16px, mobile: 16px, weight: 650, line-height: 1.3 }
    h3:       { size: 14px, mobile: 14px, weight: 650, line-height: 1.3 }
    body:     { size: 13px, mobile: 14px, line-height: 1.4 }
    body-sm:  { size: 12px, mobile: 12px, line-height: 1.35 }
    label:    { size: 13px, mobile: 14px, weight: 550 }
    caption:  { size: 11px, mobile: 12px }
    button:   { size: 12px, mobile: 14px, weight: 550 }
    numeric:  { size: 24px, mobile: 20px, weight: 700 }

radius: { base: 8px, xs: 4px, sm: 6px, md: 8px, lg: 12px, xl: 16px, 2xl: 20px, pill: 9999px, full: 9999px }

shadows:
  light:
    xs: "0 1px 0 0 rgb(26 26 26 / 0.07)"
    sm: "0 1px 0 0 rgb(204 204 204 / 0.5) inset, 0 -1px 0 0 rgb(0 0 0 / 0.17) inset, 0 0 0 1px rgb(0 0 0 / 0.08)"   # bevel: secondary buttons
    md: "0 4px 6px -2px rgb(26 26 26 / 0.20)"
    lg: "0 8px 16px -4px rgb(26 26 26 / 0.22), 0 0 0 1px rgb(0 0 0 / 0.06)"
  dark:
    xs: "0 0 0 1px rgb(255 255 255 / 0.06)"
    sm: "0 1px 0 0 rgb(255 255 255 / 0.08) inset, 0 0 0 1px rgb(255 255 255 / 0.10)"
    md: "0 4px 8px -2px rgb(0 0 0 / 0.5)"
    lg: "0 8px 20px -4px rgb(0 0 0 / 0.6), 0 0 0 1px rgb(255 255 255 / 0.06)"
---

# Shopify Polaris-inspired reference

## 1. Overview
A practical admin system for people who **run a business inside the app all day**. A light gray
canvas holds white cards with soft, subtle shadows. The primary action is near-black, not a brand
color, which keeps the admin calm and lets status colors stand out. Type is compact (13px body) to fit
dense tables and forms, while staying readable. Buttons have a subtle bevel that makes them clearly
clickable. AI features are marked with a distinctive purple "magic" accent.

**Key characteristics**
- Gray canvas ({colors.background}) + white cards. Everything lives in a card.
- Near-black primary buttons. Status colors carry the color in the UI.
- Compact density: 13px body, 32px controls, tight card padding (16px).
- Bevel/inset shadows on buttons, a gentle bottom shadow on cards.
- `magic` purple used only for AI suggestions and AI-generated content.

## 2. Principles
1. **Merchant-first efficiency.** Dense, scannable, keyboard-friendly. Common tasks take one click.
2. **Calm by default.** Neutral chrome. Color only for status and meaning.
3. **Consistency over novelty.** Every page follows the same page → card → section structure.

## 3. Color usage
- Primary actions in {colors.primary} (near-black). Only one per page header.
- Status badges are the main use of color: Paid/Active (success), Pending/Unfulfilled (warning),
  Failed/Overdue (destructive), Draft (neutral), Info.
- `magic` (extension): AI buttons ("Generate description"), AI suggestion cards and sparkle icons.
  Never used for non-AI features.

## 4. Typography
Inter at 13px body and 450–650 weights (variable font steps such as 550 and 650 are used). Page titles are
only 20px: hierarchy comes from cards and spacing, not big type. Marketing pages use the template's
display scale.

## 6. Shapes
Buttons and inputs {radius.md} 8px. Cards {radius.lg} 12px. Badges {radius.md} (not pill). Popovers
{radius.lg}.

## 7. Elevation
Cards: white on gray + {shadows.xs} (bottom hairline shadow), with no border. Secondary buttons: the bevel
({shadows.sm}). Primary button: dark fill with an inner top highlight. Popovers and modals: {shadows.lg}.

## 10. Motion
Functional and fast: 100–150ms. Buttons darken and depress slightly on press. Toasts slide up from
the bottom-center.

## 11–12. Signature components
- **Page layout:** title bar (back arrow, h1, status badge, secondary actions as buttons, primary
  action rightmost), then a 2:1 column layout (main cards | summary/side cards). Single column on mobile.
- **Index table:** inside a card, with filter tabs ("All, Unpaid, Open, Archived") and a search+filter bar
  on top. 13px rows about 40px tall, bulk-select with a sticky bulk-action bar, row click opens detail.
- **Card:** padding 16px, a header with h2 title + an optional action link right, sections divided by a
  1px {colors.border}.
- **Badge:** 20px tall, {radius.md}, soft fill + a status-dot/icon variant for progress
  ("Partially fulfilled").
- **Contextual save bar:** when a form is dirty, a dark bar at the top replaces the top bar with
  "Unsaved changes | Discard | Save".
- **Empty state:** illustration or icon, heading, one-line description, primary + secondary action,
  inside a card.

## 19. Do / Don't
**Do:** put everything in cards on a gray canvas. Use status colors for meaning. Keep density compact.
Use the contextual save bar for forms. Mark AI features with `magic`.
**Don't:** use a bright brand color for primary actions. Use large page-title type in the app. Use
`magic` for anything that isn't AI. Make floating elements without shadows.
