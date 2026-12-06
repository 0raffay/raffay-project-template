---
name: Vercel (Geist)-inspired reference
kind: design-reference
source: sources/vercel.md
personality: monochrome, engineered, exact, confident
best-for: developer platforms, infrastructure, technical SaaS, dashboards for engineers
default-theme: system
derived: dark theme (based on Geist's dark mode; the source documents light marketing pages only)
notes: Success maps to blue in the source. A green success is added for app status, with the blue kept as `info`.

colors:
  light:
    background: "#fafafa"          # canvas
    foreground: "#171717"          # ink
    card: "#ffffff"                # canvas-elevated
    card-foreground: "#171717"
    popover: "#ffffff"
    popover-foreground: "#171717"
    primary: "#171717"             # ink IS the primary
    primary-foreground: "#ffffff"
    secondary: "#ffffff"           # white pill / ghost button with hairline
    secondary-foreground: "#171717"
    accent: "#f2f2f2"              # hairline-soft
    accent-foreground: "#171717"
    muted: "#f2f2f2"
    muted-foreground: "#4d4d4d"    # body; source 'mute' #8f8f8f / 'faint' #a1a1a1 are for placeholders/disabled only
    destructive: "#c50000"         # error-deep (error #ee0000 for icons/borders)
    destructive-foreground: "#ffffff"
    success: "#297a3a"
    success-foreground: "#ffffff"
    warning: "#f5a623"
    warning-foreground: "#171717"
    info: "#0070f3"                # Vercel blue: links, focus, "ready"
    info-foreground: "#ffffff"
    border: "#ebebeb"              # hairline
    input: "#d4d4d4"
    ring: "#0070f3"
    chart-1: "#171717"
    chart-2: "#0070f3"
    chart-3: "#7928ca"
    chart-4: "#f5a623"
    chart-5: "#eb367f"
    sidebar: "#fafafa"
    sidebar-foreground: "#4d4d4d"
    sidebar-primary: "#171717"
    sidebar-primary-foreground: "#ffffff"
    sidebar-accent: "#ebebeb"
    sidebar-accent-foreground: "#171717"
    sidebar-border: "#ebebeb"
    sidebar-ring: "#0070f3"
  dark:
    background: "#0a0a0a"
    foreground: "#ededed"
    card: "#111111"
    card-foreground: "#ededed"
    popover: "#171717"
    popover-foreground: "#ededed"
    primary: "#ededed"
    primary-foreground: "#0a0a0a"
    secondary: "#0a0a0a"
    secondary-foreground: "#ededed"
    accent: "#1f1f1f"
    accent-foreground: "#ededed"
    muted: "#1a1a1a"
    muted-foreground: "#a1a1a1"
    destructive: "#ff6166"
    destructive-foreground: "#0a0a0a"
    success: "#62c073"
    success-foreground: "#0a0a0a"
    warning: "#f5a623"
    warning-foreground: "#0a0a0a"
    info: "#52a8ff"
    info-foreground: "#0a0a0a"
    border: "#2e2e2e"
    input: "#454545"
    ring: "#52a8ff"
    chart-1: "#ededed"
    chart-2: "#52a8ff"
    chart-3: "#bf7af0"
    chart-4: "#f5a623"
    chart-5: "#ff6ba6"
    sidebar: "#0a0a0a"
    sidebar-foreground: "#a1a1a1"
    sidebar-primary: "#ededed"
    sidebar-primary-foreground: "#0a0a0a"
    sidebar-accent: "#1f1f1f"
    sidebar-accent-foreground: "#ededed"
    sidebar-border: "#1f1f1f"
    sidebar-ring: "#52a8ff"

typography:
  fonts:
    sans:    { family: "Geist", fallback: "Inter, Arial, sans-serif", package: "@fontsource-variable/geist", license: "OFL" }
    heading: { family: "Geist", fallback: "Inter, Arial, sans-serif", package: "@fontsource-variable/geist", license: "OFL" }
    mono:    { family: "Geist Mono", fallback: "JetBrains Mono, ui-monospace, monospace", package: "@fontsource-variable/geist-mono", license: "OFL" }
  scale-overrides:            # from source hierarchy: weights are binary (600 headings, 500 labels, 400 rest)
    display-xl: { size: 48px, mobile: 36px, weight: 600, line-height: 1.0, tracking: -2.4px }
    display-lg: { size: 32px, mobile: 28px, weight: 600, line-height: 1.25, tracking: -1.28px }   # heading-lg
    h2:         { size: 20px, weight: 600, line-height: 1.4, tracking: -0.4px }                   # heading-md
    label:      { size: 14px, weight: 500, line-height: 1.43, tracking: -0.28px }
    eyebrow:    { font: mono, size: 12px, weight: 500, line-height: 1.33, tracking: 0, note: "UPPERCASE Geist Mono spec-sheet labels" }
    body-lg:    { size: 16px, line-height: 1.5 }
    body:       { size: 14px, line-height: 1.43 }
    body-sm:    { size: 12px, line-height: 1.33 }
    mono:       { size: 14px, line-height: 1.43 }

radius: { base: 6px, xs: 4px, sm: 6px, md: 6px, lg: 12px, xl: 16px, 2xl: 16px, pill: 100px, full: 9999px }

spacing:
  section-y: { desktop: 128px, mobile: 96px }

shadows:
  light:
    xs: "0 0 0 1px #ebebeb"
    sm: "0 0 0 1px #ebebeb, 0 1px 1px rgb(0 0 0 / 0.04)"
    md: "0 0 0 1px rgb(0 0 0 / 0.08), 0 2px 2px rgb(0 0 0 / 0.04), 0 8px 16px -4px rgb(0 0 0 / 0.04)"
    lg: "0 0 0 1px rgb(0 0 0 / 0.08), 0 2px 2px rgb(0 0 0 / 0.04), 0 8px 16px -4px rgb(0 0 0 / 0.06), 0 24px 32px -8px rgb(0 0 0 / 0.06)"
  dark:
    xs: "0 0 0 1px rgb(255 255 255 / 0.12)"
    sm: "0 0 0 1px rgb(255 255 255 / 0.12)"
    md: "0 0 0 1px rgb(255 255 255 / 0.12), 0 8px 16px -4px rgb(0 0 0 / 0.6)"
    lg: "0 0 0 1px rgb(255 255 255 / 0.14), 0 24px 48px -12px rgb(0 0 0 / 0.8)"
---

# Vercel (Geist)-inspired reference

> Full measured spec: [sources/vercel.md](sources/vercel.md).

## 1. Overview
**An exercise in subtraction.** A near-white sheet (`#fafafa`) with near-black ink (`#171717`), and
almost nothing competing. Headings, body, primary buttons and 1px borders all come from one ink-and-grey
ladder (`#171717` → `#4d4d4d` → `#8f8f8f` → `#a1a1a1`). Color appears only in the **hero mesh
gradient** (cyan → blue → violet → magenta → amber), which is the brand's entire decorative system.
Geist Sans sets tight 600 headlines. Geist Mono labels sections like a technical spec sheet.

## 2. Principles
1. **Black and white first.** Color is allowed only in the hero gradient, links and focus.
2. **Engineered precision.** Exact 1px hairlines, binary weights, aligned grids.
3. **Reads like documentation that happens to sell.**

## 3. Color mapping notes
- Primary = ink. White cards on the `#fafafa` canvas.
- Blue `#0070f3` (deep `#0761d1`, soft `#d3e5ff`) for links, focus and pricing highlights only.
- Mesh gradient and the legacy pairs (develop `#007cf0→#00dfd8`, preview `#7928ca→#ff0080`, ship
  `#ff4d4d→#f9cb28`) are **illustration assets**, not tokens.
- Source `mute #8f8f8f` and `faint #a1a1a1` fail AA as text on white: use them for placeholders,
  disabled text and the logo strip only.

## 6. Shapes: bimodal by context
- **Marketing CTAs = pills** ({radius.pill} 100px). Category tabs are 64px pills.
- **Nav and app controls = 6px** ({radius.sm}). Never mix the two in one context.
- Feature cards and code blocks {radius.lg} 12px. Pricing cards and large panels {radius.xl} 16px.
  Icon buttons and avatars are circles.

## 7. Elevation
Flat by default: 1px hairline. Level 1 adds a 1px/4% micro-shadow. Floating elements (menus, modals,
tooltips) use a fine low-alpha layered stack. No glows, no heavy drops.

## 11–12. Signature components
- `button-primary`: black pill, 16px/500, padding 0 14px. `button-secondary`: white pill.
- `button-primary-sm` ("Sign up"): black, 6px radius, 14px/500, padding 0 6px. `button-ghost-sm`:
  white + hairline.
- `feature-card`: white, hairline, 12px, 24px padding, holding an ink node-graph or code illustration.
- `code-block`: white, hairline, 12px, Geist Mono 14px.
- Page rhythm: hero with mesh → logo strip → hairline card grid → code band → template cards → CTA band
  → grey footer.

## 16. Responsive
≤640px single column with full-width pill CTAs. 768px gives 2-up grids. 1024px gives 3–4-up. 1200px+
uses the centered container.

## 19. Do / Don't
**Do:** let ink carry everything. Use hairlines before shadows. Track display type tightly. Use mono
uppercase eyebrows. Step the grey ladder deliberately.
**Don't:** fill surfaces with accent colors. Mix button shapes in one context. Stack shadows. Use
#000000 for body text. Add a second decorative system.
