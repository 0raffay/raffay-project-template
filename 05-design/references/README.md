---
doc: design-references
kind: rules
read-when: writing a project's DESIGN.md
---

# Design references

Starting points for a project's `DESIGN.md`. Each reference comes in two layers:

| Layer | Where | What it is |
|---|---|---|
| **Source** | `sources/<name>.md` | The full measured brand spec (colors, type, components, responsive rules), extracted from the live site. The most detailed and faithful layer. |
| **Normalized** | `<name>.md` | The same brand mapped onto **our template's tokens** (`../DESIGN.template.md`): full light **and** dark palettes using our token names, fonts swapped for free OFL substitutes, `scale-overrides` (differences from the template's type scale), radius, shadows, plus short notes on how source tokens map to ours. |

Use the normalized file for tokens and the source for component detail and character.

> **Adjustments in normalized files** (each file's front matter lists its own):
> - colors changed where needed to pass WCAG AA (for example Airbnb's primary uses its pressed tone #e00b41);
> - themes the brand doesn't ship are **derived** (marked `derived:`);
> - brand colors that don't fit a core token become **extension tokens** (max 4 per file);
> - proprietary fonts are replaced by free look-alikes (`substitutes:`).
> These are inspiration, not official brand specs.

## How to use

1. Read the project's business specs (persona, principles, "Brand and look").
2. Pick **one** primary reference (optionally a second to blend, for example the structure of one and the warmth of another).
3. Write the project's `DESIGN.md` from `DESIGN.template.md`:
   - start from the normalized tokens, then **shift the primary hue** and adapt to the product. Never ship
     a reference brand's exact accent, name, logo, illustrations or taglines;
   - keep the reference's *system*: how hierarchy, density, radius, button shapes and motion work;
   - read the source file for component behavior worth keeping.
4. Note in DESIGN.md §21 which references were used and what was changed.

## The collection

| Reference | Personality | Default theme | Best for | Signature |
|---|---|---|---|---|
| [linear](linear.md) · [source](sources/linear.md) | Precise, calm, technical | dark | Dev tools, productivity, power-user apps | `#010102` canvas, surface ladder, one lavender accent, -3px display tracking, 8px CTAs |
| [vercel](vercel.md) · [source](sources/vercel.md) | Monochrome, engineered | system | Developer platforms, technical SaaS | Ink-as-primary, `#fafafa` canvas + white hairline cards, hero mesh gradient, pill marketing CTAs vs 6px app buttons, mono eyebrows |
| [stripe](stripe.md) · [source](sources/stripe.md) | Polished, financial, editorial | light | Fintech, payments, B2B SaaS marketing | Gradient-mesh hero, indigo `#533afd` pills, navy ink, thin 300 display, `tnum` money, dashboard mockups |
| [notion](notion.md) · [source](sources/notion.md) | Warm, document-like, quietly playful | light | Knowledge tools, editors, content apps | Warm paper `#f6f5f4` canvas, one blue, heavy 700 headlines, decorative sticker palette, indigo night hero |
| [airbnb](airbnb.md) · [source](sources/airbnb.md) | Generous, human, photo-led | light | Consumer marketplaces, booking, listings | Rausch coral moments, modest type, photo cards, pill search with orb, single shadow tier |
| [wise](wise.md) · [source](sources/wise.md) | Bold, plain-spoken, friendly | light | Consumer fintech, non-technical audiences | Lime `#9fe870` CTAs on sage, 900-weight heroes, 24px buttons and cards, converter card |
| [calendly](calendly.md) · [source](sources/calendly.md) | Clean, dependable, practical | light | Scheduling, bookings, service businesses | Navy `#0b3558` actions, warm grouped surfaces, visible borders, 12/20px radii, booking flow |
| [shopify](shopify.md) · [source](sources/shopify.md) | Cinematic, editorial, commerce-confident | light | Commerce/growth products, premium marketing | Two tracks (black cinematic / cream transactional), thin display, pills only, aloe featured tier |
| [parchment](parchment.md) · [source](sources/parchment.md) | Quiet, literary, dignified | light | Questionnaires, assessments, reports, long reads | Warm parchment, clay accent, serif display + roman numerals, rules instead of cards, no traffic-light colors |
| [polaris](polaris.md) | Practical, dense, merchant-grade | light | Admin panels, back-office, CRMs, SMB dashboards | Gray canvas + white cards, 13px body, bevel buttons, AI-only "magic" purple. **No measured source: approximate.** |

### Quick picks
- **Non-technical small-business owners, phone first:** Calendly (structure) + Wise (warmth and boldness).
- **Owner's admin / CRM / dashboard:** Polaris, or Linear for a premium dark feel.
- **Marketing site that must build trust:** Stripe, or Shopify for a premium commerce feel.
- **Consumer booking / marketplace:** Airbnb.
- **Developer audience:** Vercel or Linear.
- **Calm guided flow or report:** Parchment.

## Adding a reference
1. Put the measured spec in `sources/<name>.md`.
2. Create `<name>.md` with the same front-matter shape as the others: every core color token in both
   `light` and `dark`, plus `fonts`, `scale-overrides`, `radius` and `shadows`.
3. Run `pnpm check:references` (library root, after `pnpm install`): every core token present in both themes, valid hex, matching keys, and AA contrast on foreground pairs.
4. Add a row to the table above.
