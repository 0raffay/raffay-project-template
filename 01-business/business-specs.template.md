---
doc: business-specs
kind: input            # you fill this in per project; the AI reads it to decide WHAT to build
copy-to: docs/product/business-specs.md
read-when: before writing any code, copy, prompt or design
---

<!--
HOW TO FILL THIS IN
- Copy this file to the new project as docs/product/business-specs.md and replace every <placeholder>.
- Sections marked (required) must be filled in. Delete (optional) sections that don't apply.
- Write for a smart outsider: plain words, short sentences, concrete examples.
- Don't describe screens or code here. Describe the business, the people, and how the product must behave.
- Tag every feature with a release: [v1] = build now, [v2] = design for it but don't build, [later] = ignore for now.

DRAFTING WITH AI
Give an AI your rough notes and this prompt:
  "Using business-specs.template.md, turn my notes into a complete business spec. Keep my wording where
   possible. Put anything you inferred under '21. Assumptions', and anything you couldn't decide under
   '20. Open questions'. Don't invent prices, numbers or integrations."
-->

# <Product name>: Product Spec (Business Context)

> Purpose of this file: give any LLM or developer working on <Product name> a clear understanding of the
> business, the customer, the problems we solve, and how the product should behave. Read this before
> writing code, copy, prompts or designs.

---

## 1. One-line summary (required)

<Product name> is a <what it is> that <main outcome> for <who>.

## 2. The name (optional)

- **Origin / meaning:** <where the name comes from>
- **Product meaning:** <how the name connects to what the product does>
- **Spelling and pronunciation:** <rules, for example "always spelled with a K">
- **Taglines:** "<tagline 1>" / "<tagline 2>"

## 3. Target customer (required)

<Who buys and uses this: segment, size, industry (or "any industry"), geography, how they work today.>

<If the product is generic or for one niche, say so, and say what every feature must therefore support.>

## 4. The customer: who they are (required)

Understand this person deeply. Every feature, screen and message must fit them.

- <Tools they use today (WhatsApp, Excel, paper…)>
- <How they get customers or do the job today>
- <What they distrust or have been burned by>
- <What they don't understand>
- <Technical skill, time available, patience for setup and instructions>
- <Language and device preferences>
- <The one thing they actually care about>

## 5. Core problems we solve (required)

| # | Problem | What it costs the customer |
|---|---------|----------------------------|
| 1 | <problem> | <cost: money, time, trust, missed opportunities> |
| 2 | <problem> | <cost> |

## 6. Users and roles (required)

Everyone who uses the product. Full permission rules go in `docs/product/roles-permissions.md`.

| Role | Who they are | What they mainly do |
|------|--------------|---------------------|
| <Owner / Admin> | <description> | <main jobs> |
| <Staff / Member> | <description> | <main jobs> |
| <End customer / Guest> | <description, for example "books without an account"> | <main jobs> |
| <Platform admin> | <our internal team, if any> | <support, billing, moderation> |

## 7. Product pillars (required)

The main areas of the product. Each pillar usually becomes one or more feature modules in the code.
Give each pillar and feature a short `slug`. The AI uses it for folder, module and route names.

### Pillar 1: <Name> · `slug: <kebab-case>`
**Goal:** <one sentence on the outcome for the customer>

- **<Feature name>** `[v1]`: <what it does, in the customer's terms. Include a concrete example.>
- **<Feature name>** `[v2]`: <…>

**Rules / constraints:** <legal limits, platform terms, things it must never do> (optional)

### Pillar 2: <Name> · `slug: <kebab-case>`
**Goal:** <…>

- **<Feature name>** `[v1]`: <…>

<!-- Mark backbone pillars (CRM, inbox, dashboard…) that other pillars depend on. -->

## 8. Configurable building blocks (optional)

Flexible features that let one product fit many kinds of customers, instead of hard-coding one industry.

- **<Building block>** `[v1]`: <what the customer can configure, with an example>

## 9. Core flows (required)

The 3 to 7 journeys that matter most, step by step. These become the end-to-end tests.

1. **<Flow name, for example "First-time setup">:** <step> → <step> → <step> → <outcome>
2. **<Flow name>:** <…>

## 10. Main data (required)

The main "things" the product stores, in business language. The AI designs the database from this.

| Thing | What it is | Key facts we store | Belongs to / relates to |
|-------|------------|--------------------|-------------------------|
| <Business> | <the tenant> | <name, brand profile, timezone, currency> | has many Staff, Services |
| <Lead> | <a potential customer> | <name, phone, source, stage> | belongs to Business |

**Lifecycles / statuses:** <for example, Lead: New → Contacted → Booked → Paid / Lost>

## 11. Product principles (required)

Numbered rules that settle design and product arguments.

1. **<Principle>.** <one-line explanation>
2. **<Principle>.** <…>

## 12. AI behavior rules (optional: only if the product has AI features)

When <Product name>'s AI writes content or talks to customers:
- <Source of truth for facts, for example the brand profile. Never invent prices, offers or claims.>
- <Language and tone>
- <What it must never promise or say>
- <When it hands over to a human>

## 13. Platform requirements (required)

Choose one option per line. The AI sets up the architecture from these.

| Requirement | Value |
|-------------|-------|
| Tenancy | <single-tenant / multi-tenant (one account = one organization with members)> |
| Primary device | <phone first / desktop first / both> |
| Languages | <en only / list>, right-to-left support: <yes / no> |
| Currencies | <single: XXX / multiple> |
| Timezones | <single / per tenant / per user> |
| Public (no-login) pages | <none / list, for example booking page, landing page> |
| Realtime needs | <none / list, for example live inbox, notifications> |
| Background jobs | <none / list, for example reminders, follow-up sequences, daily summaries> |
| File uploads | <none / list, for example documents, payment screenshots, images> |
| Emails sent | <list, for example invite, password reset, daily summary> |
| Expected scale (year 1) | <tenants, users, records per day> |
| Compliance / privacy | <GDPR, data residency, PII rules, retention> |

## 14. Integrations (optional)

| Service | Purpose | Release | Notes (approval, fallback, cost) |
|---------|---------|---------|----------------------------------|
| <WhatsApp Business API> | <messaging> | `[v1]` | <needs Meta approval; fallback: …> |
| <Payment provider> | <deposits> | `[v1]` | <local methods; v1 fallback: manual screenshot> |

## 15. Business model (optional)

- <Pricing model: subscription, usage-based, per seat…>
- <Plans or limits the product must enforce>
- <Usage costs that pricing must cover>
- <What's not decided yet>

## 16. Competition (optional)

| Competitor | What it does | Why we win |
|------------|--------------|------------|
| <name> | <…> | <…> |

**Our edge:** <one or two sentences>

## 17. Out of scope (required)

Things we are deliberately **not** building, so the AI doesn't add them.

- <for example native mobile apps, a marketplace, a public API>

## 18. Brand and look (optional: feeds `DESIGN.md`)

- **Personality:** <3 to 5 adjectives, for example trustworthy, warm, simple>
- **Visual references:** <apps or sites whose look we like, and what we like about them>
- **Existing assets:** <logo, colors, fonts, if any>
- **Theme:** <light / dark / both>

## 19. Glossary (required)

Use these exact words in the UI, the code and the docs.

| Term | Meaning | Code name |
|------|---------|-----------|
| <Lead> | <a person who showed interest but hasn't paid> | `lead` |

## 20. Open questions

Things not decided yet. The AI must not decide these silently.

- [ ] <question>

## 21. Assumptions

Filled in by the AI while building, then reviewed by a human. Each line: what was assumed, why, and
where it shows up.

- <assumption> (reason: <why>, affects: <feature / module>)
