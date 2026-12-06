---
doc: drizzle
kind: rules
copy-to: docs/guidelines/libraries/drizzle.md
applies-to: apps/api
read-when: the project uses Drizzle (only when the business specs ask for it) and you add a table, write a query or a migration
---

# Drizzle

Used **instead of TypeORM** when the business specs ask for it. Everything in `typeorm.md` §1 about data
decisions still applies (UUID v7, `timestamptz`, money in minor units, text + CHECK for enums, explicit
indexed FKs, tenant scoping, migrations only). This guide covers what's different.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Driver | `drizzle-orm/node-postgres` with a `pg` `Pool` |
| Schema files | one file per table: `features/<slug>/entities/<table>.schema.ts` (the only place `.schema.ts` is allowed) |
| Casing | TS camelCase, DB snake_case via `casing: 'snake_case'` on the client and in `drizzle.config.ts` |
| Migrations | `drizzle-kit generate` → reviewed SQL in `apps/api/drizzle/` → `drizzle-kit migrate`. Never `push` outside a throwaway local DB |
| Queries | the SQL-like query builder (`db.select()...`). Relational queries (`db.query.*`) allowed for reads with nested data |
| Injection | a `DRIZZLE` token provided by `DatabaseModule`, typed as `Db` |
| Transactions | `db.transaction(async (tx) => …)`, pass `tx` down |

## 2. Setup

Packages: `drizzle-orm`, `pg`, `uuid`; dev: `drizzle-kit`, `@types/pg`.

```
src/infrastructure/database/
├── database.module.ts      provides DRIZZLE (drizzle(pool, { schema, casing: 'snake_case' })), closes pool on shutdown
├── schema.ts               re-exports every features/*/entities/*.schema.ts (for drizzle-kit and relational queries)
├── columns.ts              shared column helpers: id(), timestamps(), organizationId(), money(), inArraySql() (enum CHECKs)
└── scoped.ts               scoped(access, table, permission) → SQL condition
drizzle/                    generated SQL migrations + meta/ (committed)
drizzle.config.ts           dialect postgresql, schema ./src/infrastructure/database/schema.ts, out ./drizzle, casing snake_case
```

Scripts: `db:generate` → `drizzle-kit generate --name <kebab-name>`, `db:migrate` → `drizzle-kit migrate`.
There is no automatic revert: write a new migration that undoes the change.

## 3. Tables

```ts
// infrastructure/database/columns.ts
export const id = () => uuid('id').primaryKey().$defaultFn(() => uuidv7());
export const timestamps = () => ({
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});
export const organizationId = () => uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' });
```

```ts
// features/leads/entities/leads.schema.ts
export const leads = pgTable('leads', {
  id: id(),
  organizationId: organizationId(),
  name: text().notNull(),
  phone: varchar({ length: 20 }).notNull(),
  stage: text().$type<LeadStage>().notNull().default('new'),
  source: text(),
  assignedToId: uuid().references(() => users.id, { onDelete: 'set null' }),
  version: integer().notNull().default(1),
  ...timestamps(),
}, (t) => [
  index().on(t.organizationId, t.createdAt),
  index().on(t.assignedToId),
  check('leads_stage_check', inArraySql(t.stage, LEAD_STAGES)),
]);

export type LeadRow = typeof leads.$inferSelect;
export type NewLeadRow = typeof leads.$inferInsert;
```
Row types (`LeadRow`) stay inside the api. API types come from contracts.

## 4. Queries

```ts
constructor(@Inject(DRIZZLE) private readonly db: Db) {}

async findOne(access: Access, id: string) {
  const [lead] = await this.db.select().from(leads)
    .where(and(eq(leads.id, id), scoped(access, leads, 'leads:read')))
    .limit(1);
  if (!lead) throw new NotFoundError();
  return toLeadResponse(lead);
}
```

Lists (`leads.queries.ts`): build an array of conditions (scope first), apply allow-listed sort with
`asc()/desc()`, then `paginate(db, query, { page, pageSize })` from `common/pagination` (runs the page
query and a `count()` with the same `where`).

Optimistic concurrency:
```ts
const updated = await tx.update(leads)
  .set({ ...changes, version: sql`${leads.version} + 1` })
  .where(and(eq(leads.id, id), eq(leads.version, input.version), scoped(access, leads, 'leads:update')))
  .returning();
if (updated.length === 0) throw new ConflictError('VERSION_CONFLICT');
```

## 5. Rules

- Every query on tenant data includes `scoped(...)`. No exceptions.
- `sql\`\`` template only with interpolated values (they become parameters). Never `sql.raw` with input.
- Select explicit columns for large tables (`db.select({ id: leads.id, … })`).
- Read the generated SQL migration before applying it. Same safety rules as `typeorm.md` §5.
- Never `drizzle-kit push` against shared, staging or production databases.

## 6. Testing

Same as TypeORM: Testcontainers Postgres, real migrations applied with `migrate()` from
`drizzle-orm/node-postgres/migrator`, factories insert through the `Db`.

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Column names come out camelCase in SQL | `casing` set on the client but not in `drizzle.config.ts` (or vice versa) | set `casing: 'snake_case'` in both |
| `updatedAt` never changes | no `$onUpdate` | use the `timestamps()` helper |
| Migration missing a table | table file not re-exported from `schema.ts` | add the export, regenerate |
| `bigint` precision | `bigint({ mode: 'number' })` is safe only to 2^53 | fine for minor-unit money; use `mode: 'bigint'` beyond |

## 8. Version notes

Drizzle's API moves quickly. Before writing code, check the installed major's docs for: column builder
names without the explicit DB name (`text()`), the third `pgTable` argument returning an **array**, and the
relations API (`relations()` vs. newer `defineRelations()`). Follow what the installed version documents.
