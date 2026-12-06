---
doc: database-schema
kind: template
copy-to: docs/implementation/<feature-slug>/database-schema.md
---

<!--
HOW TO USE
- Write it during planning (before the migration). Keep it true in the SAME commit as every entity or migration change.
- One "## Table" section per table this feature OWNS. Tables owned by other features are only linked.
- check:docs compares table and column names here with the entities. Names must match exactly (snake_case).
-->

# <Feature name>: Database schema

**Owner feature:** `<feature-slug>` · **Tenant-scoped:** <yes: every table has organization_id / no>

## Overview

<!-- 2–4 sentences: what the data represents, and how the tables relate. -->
<…>

```
<table_a> 1 ──< N <table_b>
<table_b> N >── 1 <other_feature_table>   (owned by `<other-slug>`)
```

---

## Table: `<table_name>`

<One line: what one row represents.>

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | no | uuid v7 | primary key |
| `organization_id` | uuid | no | | FK → `organizations.id`, on delete cascade <!-- tenant-scoped only --> |
| `<column>` | <text / varchar(n) / integer / bigint / boolean / timestamptz / date / jsonb / uuid> | <yes/no> | <value> | <meaning, allowed values (CHECK), units; money = bigint minor units + currency> |
| `created_at` | timestamptz | no | now() | |
| `updated_at` | timestamptz | no | now() | auto-updated |

**Indexes**
| Name | Columns | Unique | Why |
|---|---|---|---|
| `<table>_<cols>_idx` | `(organization_id, <col>)` | no | <the query it serves> |

**Constraints**
- <checks, unique rules, for example "status in (…)", "ends_at > starts_at">

**Relations**
- `<column>` → `<table>.<column>` (<on delete cascade / restrict / set null>): <why that delete rule>

**Lifecycle / status values** (if any)
`<status_a>` → `<status_b>` → `<status_c>`: <who or what moves it>

**Data rules**
- <soft delete? retention? PII columns? encrypted columns? who may read it>

---

## Enums

| Enum | Values | Used by |
|---|---|---|
| `<enum_name>` | `a`, `b`, `c` | `<table>.<column>`: text + CHECK constraint (mirrors `packages/contracts/src/<slug>/<slug>.enums.ts`) |

---

## Migrations

| Migration | Date | What it did |
|---|---|---|
| `<timestamp>-<name>` | <YYYY-MM-DD> | <created tables …> |
