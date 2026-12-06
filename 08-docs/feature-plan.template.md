---
doc: feature-plan
kind: template
copy-to: docs/implementation/<feature-slug>/feature-plan.md
---

<!--
HOW TO USE
- Created by `pnpm new:feature <slug>`. Fill §1–§6 BEFORE coding, then stop for human approval.
- §7 "As built" stays true in the SAME commit as every code change (check:docs verifies it).
- Delete rows/sections that don't apply in §7 by writing "None." (keep the heading).
- Use glossary terms from docs/product/business-specs.md.
-->

# <Feature name>

| | |
|---|---|
| **Slug** | `<feature-slug>` |
| **Status** | Draft <!-- Draft → Approved → In progress → Done (→ Changed) --> |
| **Pillar** | <business-specs pillar / section this comes from> |
| **Release** | [v1] |
| **Apps** | api, web <!-- or api only / web only --> |
| **Depends on** | <other feature slugs, or "none"> |

---

## 1. Goal

<One or two sentences: what problem this solves for which user, and how we know it worked.>

## 2. User stories

| # | As a… | I want to… | So that… | Acceptance criteria |
|---|---|---|---|---|
| 1 | <role> | <action> | <outcome> | <testable conditions, one per line> |
| 2 | | | | |

## 3. Scope

**In scope**
- <…>

**Out of scope** (explicitly not now)
- <…>

## 4. Approach

<!-- Short. Enough for a reviewer to spot a wrong direction before code exists. -->
- **Data:** <tables to add/change; details in database-schema.md>
- **API:** <endpoints to add, in one line each>
- **Jobs / realtime:** <background work, events, or "none">
- **UI:** <pages and main components; which DESIGN.md patterns/components they use>
- **Permissions:** <who can do what>
- **Edge cases:** <empty states, limits, concurrency, failures, time zones, money rounding…>
- **Risks / assumptions:** <anything uncertain; also add to business-specs Assumptions if it's product-level>

## 5. Steps

<!-- Small, independently verifiable steps. Tick as you go. -->
- [ ] Contracts: schemas + enums + routes in `packages/contracts/src/<feature-slug>/`
- [ ] Database: entities + migration, database-schema.md final
- [ ] API: service + controller + DTOs + Swagger
- [ ] API tests: e2e for every endpoint (happy, validation, auth)
- [ ] Web: service + keys + query hooks
- [ ] Web: pages + components + loading/empty/error states
- [ ] Web tests: components/forms; e2e for the core flow (if listed in business specs)
- [ ] §7 As built complete · `pnpm check` green

## 6. Open questions

- [ ] <question> (owner: <who decides>)

---

## 7. As built

<!-- LIVING SECTION: must match the code at all times. One line per item. -->

### Endpoints
| Method | Path | Roles | Purpose |
|---|---|---|---|
| GET | `/api/v1/<resource>` | <owner, staff> | <one line> |

### Jobs
| Queue | Job | Trigger | Purpose |
|---|---|---|---|
| `<queue>` | `<job-name>` | <event / cron "0 9 * * *" / delay> | <one line> |

### Realtime
| Event | Direction | Room / audience | Purpose |
|---|---|---|---|
| `<resource>.<past-verb>` | server → client | `org:<id>` / `user:<id>` | <one line> |

### Env vars
| Variable | App | Required | Purpose |
|---|---|---|---|
| `<NAME>` | api | yes | <one line> |

### Pages
| Route | Page component | Access | Purpose |
|---|---|---|---|
| `/<path>` | `<name>.page.tsx` | <roles / public> | <one line> |

### Emails & notifications
| Name | Channel | Trigger | Recipient |
|---|---|---|---|
| `<template-name>` | email / WhatsApp / in-app | <when> | <who> |

### Permissions
| Action | Allowed roles | Notes |
|---|---|---|
| <action> | <roles> | <tenant scoping, ownership rules> |

---

## Change log

<!-- One dated line per scope change after approval. -->
- <YYYY-MM-DD>: <what changed and why>
