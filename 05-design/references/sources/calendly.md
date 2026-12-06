---
version: alpha
name: Calendly
description: "Calendly is the modern scheduling platform that makes “finding time” a breeze. When connecting is easy, your teams can get more done."
sourceUrl: "https://calendly.com"

colors:
  text: "#0a0a0a"
  accent: "#071a31"
  border: "#5f6d77"
  primary: "#0b3558"
  surface: "#fcfbf8"
  background: "#ffffff"
  on-primary: "#ffffff"
  text-muted: "#0b3558"

typography:
  display:
    fontFamily: "Calendly Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -2px
  heading:
    fontFamily: "Calendly Sans, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "gilroy, gilroy Fallback, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4

spacing:
  base: 8px
  scale: [8, 16, 24, 40, 48, 56, 80, 96]

radius:
  lg: 20px
  md: 12px
  sm: 4px
  xl: 40px

shadows:
  card: "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(95, 109, 119, 0.04) 0px 4px 5px 0px, rgba(95, 109, 119, 0.03) 0px 8px 15px 0px, rgba(95, 109, 119, 0.06) 0px 15px 30px 0px"
  elevated: "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(95, 109, 119, 0.04) 0px 4px 5px 0px, rgba(95, 109, 119, 0.03) 0px 8px 15px 0px, rgba(95, 109, 119, 0.08) 0px 30px 50px 0px"

motion:
  duration-fast: 1ms
  duration-base: 150ms
  duration-slow: 300ms
  easing: "cubic-bezier(0.4, 0, 0.2, 1)"

breakpoints: [1201px]
---

## Rationale

Calendly’s visual system should make scheduling feel straightforward and dependable. A bright page background, dark readable text, and a restrained blue palette keep the interface focused on the practical task of finding time.

Typography and layout should make important choices easy to scan. Confident display headings establish hierarchy, while compact body text supports the supporting details, links, and controls that appear across a scheduling experience.

Use quiet surfaces, clear borders, and measured spacing rather than decorative effects. This creates room for meeting information and booking controls to stand out without making the page feel crowded or overly formal.

## 1. Visual Theme & Atmosphere

Build a light, composed interface with white as the dominant page color and warm near-white surfaces to distinguish grouped content. Use deep blue for prominent actions and selected states, and near-black for primary reading text. Keep accent usage intentional so that calls to action remain easy to identify.

Favor a clean editorial hierarchy: a concise display heading, a supporting explanation, then a clearly grouped action or information area. Use generous space around major sections, but keep form controls and related details close enough to read as one task.

Use borders to define interactive or grouped areas instead of adding strong decorative effects. The measured shadows are extremely subtle, so avoid heavy elevation. Reserve cards and panels for content that benefits from separation, such as meeting details or grouped scheduling options.

## 2. Color System

- Page background: white, `#ffffff`. Use it as the default canvas. Near-black text on this background measures 19.8:1, and muted blue text measures 12.62:1.
- Primary action: deep blue, `#0b3558`. Use it for the main call to action and selected controls. White text on this primary color measures 12.62:1.
- Text: near-black, `#0a0a0a`. Use it for headings, body copy, and essential control labels. On the white page background, it measures 19.8:1.
- Muted text: deep blue, `#0b3558`. Use it for supporting copy and secondary navigation text, not to imply a disabled state. On white, it measures 12.62:1.
- Surface: warm off-white, `#fcfbf8`. Use it to group related content against the white page background. Near-black text on this surface measures 19.13:1.
- Border: slate gray, `#5f6d77`. Use it to define input edges and panel boundaries. No measured contrast ratio is supplied for this color against the page or surface, so use it as a visible boundary, not as small text.
- Accent: very dark navy, `#071a31`. Use it sparingly for emphasis within a deep-blue visual context, such as a selected navigation detail. No measured contrast ratio is supplied for this color against the page or surface.

Keep text and its background distinct. Use the supplied pairings for text on white or warm off-white, and white text on primary blue. Do not assume an unlisted pairing has a verified contrast ratio.

## 3. Typography

Use Calendly Sans for display headings and section headings. The measured display style is 48px, weight 500, with a 1.1 line height and -2px letter spacing. Use it for the main page message, keeping the line length short enough to read as a clear introduction rather than a dense paragraph.

Use the measured heading style for section titles: 22px, weight 500, and 1.4 line height. Use gilroy for body text, set at 14px, weight 500, and 1.4 line height. Use the listed system sans-serif fallbacks when a site font is unavailable. Preserve this hierarchy across screens: display heading first, section heading next, then body and control text.

Keep control labels concise and legible. Use the body style for buttons, navigation labels, and form labels so they feel consistent with supporting copy. Do not reduce key instructions or action labels below the measured body size.

## 4. Components & Patterns

Use a consistent control language across booking flows. Buttons should have explicit fills, readable labels, and defined borders. Inputs and panels need visible boundaries against their surrounding backgrounds. The values below specify a concrete implementation using the measured palette, radii, spacing, and type styles.

- Primary button: fill `#0b3558`, text `#ffffff`, border 1px solid `#0b3558`, radius 12px, padding 16px vertical and 24px horizontal, type 14px weight 500. Use for the main booking or account action in a section.
- Secondary button: fill `#ffffff`, text `#0b3558`, border 1px solid `#0b3558`, radius 12px, padding 16px vertical and 24px horizontal, type 14px weight 500. Use for a lower-priority action beside or below the primary button.
- Card or panel: fill `#fcfbf8`, text `#0a0a0a`, border 1px solid `#5f6d77`, radius 20px, padding 24px, type 14px weight 500. Use to group related meeting details or scheduling choices.
- Input: fill `#ffffff`, text `#0a0a0a`, border 1px solid `#5f6d77`, radius 12px, padding 16px, type 14px weight 500. Use for editable values and search or booking fields, with a visible label outside the field.
- Navigation: fill `#ffffff`, text `#0b3558`, border 1px solid `#5f6d77`, radius 4px, padding 16px, type 14px weight 500. Use for top-level links; distinguish the current destination with a 2px bottom border in `#0b3558`.
- Section header: fill `#fcfbf8`, text `#0a0a0a`, border 1px solid `#5f6d77`, radius 12px, padding 24px, type 22px weight 500. Use at the start of a grouped content area, with the title visually above its supporting details.

Here, fill means the component’s background color, border means its visible outline, radius means corner rounding, and padding means the space inside its edges. Keep the primary button visually stronger than the secondary button by reserving the primary fill for the leading action.

## 5. Spacing & Layout

Use an 8px spacing base and the measured scale of 8, 16, 24, 40, 48, 56, 80, and 96px. Use 8px for compact separation, 16px for related controls, and 24px for internal panel padding. Use 40px or 48px to separate related content groups, and reserve 80px or 96px for major page-section separation.

The measured responsive breakpoint is 1201px. At widths below 1201px, stack two-column content and keep controls within the available width. At 1201px and above, use side-by-side content where it improves scanning, while keeping the main heading and primary action prominent. Do not introduce additional breakpoint values as if measured.

## 6. Motion & Interaction

Use the measured easing curve, `cubic-bezier(0.4, 0, 0.2, 1)`, for transitions that clarify a state change, such as a menu opening or a control becoming selected. Keep motion restrained and do not make essential content depend on animation.

The measured base duration is 150ms. Use it for ordinary hover, focus, and selected-state transitions. The fast duration is 1ms, appropriate for changes that should appear effectively immediate. The slow duration is 300ms, suitable for a larger panel or menu transition. Respect reduced-motion preferences by removing nonessential transitions while preserving the resulting state.

## Accessibility

Keep labels visible, give controls a clear name, and preserve a logical reading and focus order. Do not use color alone to communicate selection, status, or errors. Pair a color change with a border, text, or other explicit state cue.

### Contrast Ratios

The measured ratios meet WCAG AA for normal text, which requires 4.5:1:

- Near-black text `#0a0a0a` on white background `#ffffff`: 19.8:1.
- Muted text `#0b3558` on white background `#ffffff`: 12.62:1.
- White text `#ffffff` on primary `#0b3558`: 12.62:1.
- Primary `#0b3558` on white background `#ffffff`: 12.62:1.
- Near-black text `#0a0a0a` on warm surface `#fcfbf8`: 19.13:1.

### Minimum Requirements

- Touch target: 44x44px minimum
- Focus indicator: 2px outline, 2px offset

---

AI-written from measured design tokens, page text and signals. Model: openai/gpt-6-luna. Date: 2026-10-05. Review status: unreviewed.
