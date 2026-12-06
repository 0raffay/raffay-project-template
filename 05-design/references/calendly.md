---
name: Calendly-inspired reference
kind: design-reference
source: sources/calendly.md
personality: clean, dependable, composed, practical
best-for: scheduling, bookings, appointments, service businesses, SMB tools
default-theme: light
derived: >
  Semantic colors, the chart palette, the light hairline border and the dark theme are derived. The
  source is AI-written from measured tokens and marked "unreviewed": it lists primary = deep navy
  #0b3558, not Calendly's familiar bright blue. Treat it as a navy-led scheduling system.

colors:
  light:
    background: "#ffffff"
    foreground: "#0a0a0a"
    card: "#fcfbf8"                # warm off-white surface for grouped content
    card-foreground: "#0a0a0a"
    popover: "#ffffff"
    popover-foreground: "#0a0a0a"
    primary: "#0b3558"             # deep blue: main action + selected controls (12.6:1)
    primary-foreground: "#ffffff"
    secondary: "#ffffff"           # white + 1px primary border
    secondary-foreground: "#0b3558"
    accent: "#f1f4f8"
    accent-foreground: "#071a31"
    muted: "#fcfbf8"
    muted-foreground: "#5f6d77"    # slate (5.3:1)
    destructive: "#b42318"
    destructive-foreground: "#ffffff"
    success: "#0a7f4f"
    success-foreground: "#ffffff"
    warning: "#b54708"
    warning-foreground: "#ffffff"
    info: "#0b5cad"
    info-foreground: "#ffffff"
    border: "#e2e0d9"              # derived soft hairline for dividers
    input: "#5f6d77"               # source border: inputs and panel edges
    ring: "#0b3558"
    chart-1: "#0b3558"
    chart-2: "#3d8bd9"
    chart-3: "#0aa5b0"
    chart-4: "#e8833a"
    chart-5: "#8a63d2"
    sidebar: "#ffffff"
    sidebar-foreground: "#0b3558"  # nav text is deep blue
    sidebar-primary: "#0b3558"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#f1f4f8"
    sidebar-accent-foreground: "#071a31"
    sidebar-border: "#e2e0d9"
    sidebar-ring: "#0b3558"
  dark:
    background: "#071a31"          # source accent navy as the dark canvas
    foreground: "#eef3fa"
    card: "#0d2540"
    card-foreground: "#eef3fa"
    popover: "#13304f"
    popover-foreground: "#eef3fa"
    primary: "#cfe2ff"
    primary-foreground: "#071a31"
    secondary: "#071a31"
    secondary-foreground: "#cfe2ff"
    accent: "#163759"
    accent-foreground: "#eef3fa"
    muted: "#0f2a47"
    muted-foreground: "#9fb4cc"
    destructive: "#ff7a70"
    destructive-foreground: "#071a31"
    success: "#2ed39a"
    success-foreground: "#071a31"
    warning: "#ffb547"
    warning-foreground: "#071a31"
    info: "#5aa7ff"
    info-foreground: "#071a31"
    border: "#1d3a5e"
    input: "#5f7a99"
    ring: "#cfe2ff"
    chart-1: "#cfe2ff"
    chart-2: "#5aa7ff"
    chart-3: "#2fd0da"
    chart-4: "#ffa94d"
    chart-5: "#b79cff"
    sidebar: "#071a31"
    sidebar-foreground: "#9fb4cc"
    sidebar-primary: "#cfe2ff"
    sidebar-primary-foreground: "#071a31"
    sidebar-accent: "#13304f"
    sidebar-accent-foreground: "#eef3fa"
    sidebar-border: "#13304f"
    sidebar-ring: "#cfe2ff"

typography:
  fonts:
    sans:    { family: "Manrope", fallback: "gilroy, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif", package: "@fontsource-variable/manrope", license: "OFL", substitutes: "Gilroy (body)" }
    heading: { family: "Inter", fallback: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", package: "@fontsource-variable/inter", license: "OFL", substitutes: "Calendly Sans (display)" }
    mono:    { family: "JetBrains Mono", fallback: "ui-monospace, Menlo, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL" }
  scale-overrides:
    display-xl: { size: 48px, mobile: 34px, weight: 500, line-height: 1.1, tracking: -2px }
    h2:         { size: 22px, weight: 500, line-height: 1.4 }     # section heading
    body:       { size: 14px, mobile: 16px, weight: 500, line-height: 1.4 }
    label:      { size: 14px, weight: 500, line-height: 1.4 }
    button:     { size: 14px, weight: 500, line-height: 1.4 }

radius: { base: 12px, xs: 4px, sm: 4px, md: 12px, lg: 20px, xl: 20px, 2xl: 40px, pill: 9999px, full: 9999px }

spacing:
  unit: 8px
  scale: [0, 8, 16, 24, 40, 48, 56, 80, 96]
  section-y: { desktop: 96px, mobile: 56px }

breakpoints: { note: "source measured a single breakpoint at 1201px: stack two-column content below it" }

motion:
  duration: { instant: 1ms, base: 150ms, slow: 300ms }
  easing: { standard: "cubic-bezier(0.4, 0, 0.2, 1)" }

shadows:
  light:
    xs: "none"
    sm: "0 4px 5px rgb(95 109 119 / 0.04), 0 8px 15px rgb(95 109 119 / 0.03), 0 15px 30px rgb(95 109 119 / 0.06)"
    md: "0 4px 5px rgb(95 109 119 / 0.04), 0 8px 15px rgb(95 109 119 / 0.03), 0 15px 30px rgb(95 109 119 / 0.06)"
    lg: "0 4px 5px rgb(95 109 119 / 0.04), 0 8px 15px rgb(95 109 119 / 0.03), 0 30px 50px rgb(95 109 119 / 0.08)"
  dark:
    xs: "none"
    sm: "0 8px 15px rgb(0 0 0 / 0.3)"
    md: "0 15px 30px rgb(0 0 0 / 0.4)"
    lg: "0 30px 50px rgb(0 0 0 / 0.5)"
---

# Calendly-inspired reference

> Full measured spec: [sources/calendly.md](sources/calendly.md) (AI-written from measured tokens, unreviewed).

## 1. Overview
Scheduling made **straightforward and dependable**. White is the dominant canvas. Warm near-white
surfaces (`#fcfbf8`) group related content. **Deep navy-blue (`#0b3558`)** is used for main actions and
selected states, and near-black for reading text. Borders, not effects, define interactive areas:
shadows are extremely subtle. Clean editorial hierarchy: a concise display heading, a supporting
explanation, then a clearly grouped action or information area.

## 2. Principles
1. **Fewest steps to "booked".** One task per area. Keep controls close to what they act on.
2. **Borders over decoration.** Visible edges on inputs and panels. Shadows barely present.
3. **Reserve the primary fill for the leading action.** The secondary is outlined.

## 3. Color mapping notes
- Primary navy for the main CTA, selected dates/slots and the current nav destination
  (a 2px bottom border).
- Muted text in the source equals the primary navy. Here `muted-foreground` uses slate `#5f6d77` so it
  reads as secondary.
- Source border `#5f6d77` → `input` (inputs and panel edges). A softer derived `border` is used for dividers.
- Accent navy `#071a31`: sparing emphasis inside navy contexts.

## 6. Shapes
Buttons and inputs {radius.md} 12px. Cards, panels and section headers {radius.lg} 20px. Nav items
{radius.xs} 4px. Large containers up to 40px. Calendar day cells are circles.

## 7. Elevation
Cards use 1px border + {colors.card} + a near-invisible slate-tinted layered shadow. Elevated surfaces
deepen only the last layer (`0 30px 50px /8%`).

## 11–12. Signature components
- **Primary button:** navy fill, white 14/500, 1px navy border, 12px radius, padding 16px 24px.
  **Secondary:** white, navy text and border.
- **Card / panel:** `#fcfbf8`, 1px `#5f6d77`, 20px radius, 24px padding.
- **Input:** white, 1px `#5f6d77`, 12px radius, 16px padding, label outside.
- **Navigation:** navy text, 16px padding, current page = 2px navy bottom border.
- **Section header:** surface fill, 12px radius, 24px padding, 22px/500 title.
- **Booking flow (pattern):** month calendar (circle days, selected = navy) → time-slot column (outlined
  slots, selected = filled navy + "Next") → short form → confirmation with a summary and time zone.

## 16. Responsive
A single measured breakpoint at 1201px: two-column content stacks below it. Touch targets are at least
44×44. Focus is a 2px outline with a 2px offset.

## 19. Do / Don't
**Do:** keep white dominant. Group with warm surfaces and visible borders. Show time zones. Make the
primary action clearly stronger than the secondary.
**Don't:** add decorative effects or heavy shadows. Use color alone for selection or status. Drop
action labels below 14px.
