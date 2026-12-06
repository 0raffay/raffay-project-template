---
name: Parchment editorial reference
kind: design-reference
source: sources/parchment.md      # supplied as "polaris.md": a warm field-guide design, not Shopify Polaris
personality: quiet, dignified, literary, trustworthy, unhurried
best-for: guided questionnaires, assessments, advisory/report tools, long-form reading, calm single-flow products
default-theme: light
derived: >
  Dark theme ("lamp-lit" ink canvas) and semantic colors. The source deliberately avoids
  traffic-light colors; status is carried by words. Hex values were converted from the source's OKLCH.

colors:
  light:
    background: "#f6f1e9"          # paper     oklch(96% .012 80)
    foreground: "#121b25"          # ink       oklch(22% .024 250)
    card: "#fbf8f3"                # paper-inset
    card-foreground: "#121b25"
    popover: "#fbf8f3"
    popover-foreground: "#121b25"
    primary: "#90452d"             # clay      oklch(48% .108 38)
    primary-foreground: "#fbf8f3"  # clay-on
    secondary: "#fbf8f3"           # paper-inset + rule border
    secondary-foreground: "#121b25"
    accent: "#ede7dd"              # paper-deep: hover wash
    accent-foreground: "#121b25"
    muted: "#ede7dd"
    muted-foreground: "#39444e"    # ink-2; ink-3 #6c767f = fine print
    destructive: "#9b2c2c"
    destructive-foreground: "#fbf8f3"
    success: "#3f6b45"
    success-foreground: "#fbf8f3"
    warning: "#8a5a12"
    warning-foreground: "#fbf8f3"
    info: "#2f5878"
    info-foreground: "#fbf8f3"
    border: "#cac3b7"              # rule
    input: "#a69d90"               # rule-strong
    ring: "#b85130"                # focus     oklch(56% .142 38)
    chart-1: "#90452d"
    chart-2: "#2f5878"
    chart-3: "#6c767f"
    chart-4: "#a67c3d"
    chart-5: "#3f6b45"
    sidebar: "#f6f1e9"
    sidebar-foreground: "#39444e"
    sidebar-primary: "#90452d"
    sidebar-primary-foreground: "#fbf8f3"
    sidebar-accent: "#f9dace"      # clay-soft: selected wash
    sidebar-accent-foreground: "#6e2a17"
    sidebar-border: "#cac3b7"
    sidebar-ring: "#b85130"
    clay-soft: "#f9dace"           # extension: selected row/choice wash
    clay-soft-foreground: "#6e2a17" # clay-deep
  dark:
    background: "#121b25"
    foreground: "#f1ebe1"
    card: "#18222d"
    card-foreground: "#f1ebe1"
    popover: "#1e2935"
    popover-foreground: "#f1ebe1"
    primary: "#d98a6c"
    primary-foreground: "#121b25"
    secondary: "#18222d"
    secondary-foreground: "#f1ebe1"
    accent: "#202c38"
    accent-foreground: "#f1ebe1"
    muted: "#18222d"
    muted-foreground: "#aeb6bd"
    destructive: "#e98a80"
    destructive-foreground: "#121b25"
    success: "#8dbb92"
    success-foreground: "#121b25"
    warning: "#d9a95b"
    warning-foreground: "#121b25"
    info: "#8db4d4"
    info-foreground: "#121b25"
    border: "#2c3845"
    input: "#55606b"
    ring: "#e0906f"
    chart-1: "#d98a6c"
    chart-2: "#8db4d4"
    chart-3: "#aeb6bd"
    chart-4: "#d9a95b"
    chart-5: "#8dbb92"
    sidebar: "#121b25"
    sidebar-foreground: "#aeb6bd"
    sidebar-primary: "#d98a6c"
    sidebar-primary-foreground: "#121b25"
    sidebar-accent: "#3a2a24"
    sidebar-accent-foreground: "#f3c9b8"
    sidebar-border: "#2c3845"
    sidebar-ring: "#e0906f"
    clay-soft: "#3a2a24"
    clay-soft-foreground: "#f3c9b8"

typography:
  fonts:
    sans:    { family: "Inter", fallback: "system-ui, sans-serif", package: "@fontsource-variable/inter", license: "OFL" }
    heading: { family: "Newsreader", fallback: "Georgia, serif", package: "@fontsource-variable/newsreader", license: "OFL", note: "optical-size axis; lining figures for numerals" }
    mono:    { family: "JetBrains Mono", fallback: "ui-monospace, monospace", package: "@fontsource-variable/jetbrains-mono", license: "OFL" }
  scale-overrides:            # ~1.2 ratio; serif display, sans UI
    display-xl: { font: heading, size: 44px, mobile: 34px, weight: 500, line-height: 1.1, tracking: -0.01em, note: "max 18ch" }
    h1:         { font: heading, size: 30px, weight: 500, line-height: 1.2 }
    h2:         { font: heading, size: 24px, weight: 500, line-height: 1.25, note: "with roman numeral in clay-deep" }
    lead:       { size: 17px, line-height: 1.7, note: "standfirst" }
    body:       { size: 16px, mobile: 16px, line-height: 1.7 }
    body-sm:    { size: 15px, line-height: 1.6 }
    caption:    { size: 13px, line-height: 1.6 }
    eyebrow:    { font: heading, size: 12.5px, weight: 600, tracking: 0.22em, note: "uppercase serif: wordmark, 'Your plan'" }
    button:     { size: 15px, weight: 500 }

radius: { base: 6px, xs: 2px, sm: 4px, md: 6px, lg: 8px, xl: 12px, 2xl: 12px, pill: 9999px, full: 9999px }

layout:
  container-app: 704px            # single column 44rem; no sidebar, no app shell
  container-prose: 60ch

motion:
  duration: { base: 150ms }
  easing: { standard: "ease-out" }
  note: "color transitions only; no layout or entrance animation"

shadows:
  light: { xs: "none", sm: "none", md: "0 8px 24px -12px rgb(18 27 37 / 0.18)", lg: "0 16px 40px -16px rgb(18 27 37 / 0.24)" }
  dark:  { xs: "none", sm: "none", md: "0 8px 24px -12px rgb(0 0 0 / 0.5)", lg: "0 16px 40px -16px rgb(0 0 0 / 0.6)" }
---

# Parchment editorial reference

> Full spec: [sources/parchment.md](sources/parchment.md). It was supplied as `polaris.md` but describes a
> custom warm-parchment design, not Shopify Polaris.

## 1. Overview
**A well-set page from a thoughtful field guide, read under lamp light.** Warm parchment surfaces
(every neutral tinted toward warm yellow), deep blue-black ink, and **one grounded clay accent**, used
only for the primary action, the current selection, the star mark and a few numeric accents. A serif
(Newsreader) carries headings, roman numerals and italic marginalia. Inter carries the UI. One column,
no cards, no app shell: sections separated by hairline rules and ornaments.

## 2. Principles
1. **Restraint.** No decoration. Clay only where action or selection lives.
2. **Words over traffic lights.** Status ("Lower", "Moderate", "Elevated") is typographic, not color-coded.
3. **Reading rhythm.** 60ch lines, line-height 1.7, generous gaps between sections (3.5rem).

## 3. Color mapping notes
- Primary hover/focus deepens to clay-deep `#6e2a17`, keeping the clay-on foreground. Never let a
  primary button inherit its text color.
- `clay-soft` (extension) is the selected-row wash. `accent` (paper-deep) is the hover wash.
- Semantic tokens are derived for app use. Follow the source's stance: don't color-code risk.

## 6. Shapes
Buttons and selects {radius.md} 6px, 2.75–3rem tall. Choice controls 20px boxes. Minimal rounding
elsewhere. Rules (1px) and a 2px ink top rule mark weight.

## 11–12. Signature components
- **Masthead:** 12–16px clay four-point star mark + tracked uppercase serif wordmark.
- **Section heading:** clay-deep roman numeral + serif h2 on one baseline, with a hairline above.
- **Choice row:** a full-width `<li>` with hairlines above and below. Hover = paper-deep, selected = clay-soft,
  control fills clay.
- **Buttons:** primary (clay, trailing chevron), secondary (paper-inset + rule), strong (ink fill,
  for momentary actions), text (ink-3, underline offset 6px).
- **Result panel:** 2px ink top rule, tracked serif eyebrow, serif display h2, numbered list with
  clay-deep serif counters (01, 02…).
- **Marginalia:** italic serif with a clay "§", hairline above. **Ornament:** rule · star · rule.
- Focus: 2px clay ring at a 3px offset, never removed.

## 16. Responsive
Single 44rem column. 1.5rem side padding (2.5rem at sm+). The hero standfirst and marginalia go from two
columns to stacked on mobile.

## 19. Do / Don't
**Do:** tint every neutral warm. Use serif for display and numerals. Use rules instead of cards.
Animate color only. Write status in words.
**Don't:** use traffic-light status colors. Add an app shell or sidebars. Animate layout. Use clay
decoratively.
