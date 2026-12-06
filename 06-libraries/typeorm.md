---
doc: typeorm
kind: rules
copy-to: docs/guidelines/libraries/typeorm.md
applies-to: apps/api
read-when: adding or changing an entity, writing a query, creating a migration, using a transaction
---

# TypeORM

The default ORM. Entities describe tables, **migrations change them**, services query through
repositories scoped to the current tenant. The database is the source of truth for data; contracts are the
source of truth for the API. Never return an entity from a controller.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Driver | `pg` |
| Schema changes | migrations only. `synchronize: false` everywhere (tests run migrations too) |
| Naming | `SnakeNamingStrategy` (`typeorm-naming-strategies`): `organizationId` → `organization_id` |
| Primary keys | UUID v7 generated in the app (`uuid` package) |
| Timestamps | `timestamptz`, UTC |
| Money | `bigint` minor units, transformed to `number` (safe up to 2^53) + a `currency` `char(3)` column |
| Enums | `text` column + a `CHECK` constraint from the contract enum (not Postgres enum types: hard to change) |
| Soft delete | `@DeleteDateColumn deletedAt` only where the feature plan needs history/undo |
| Concurrency | `@VersionColumn version` on concurrently-edited records |
| Relations | defined for joins, **never** `eager: true`, never `cascade` for deletes (use FK `ON DELETE`) |
| Query style | repository API for simple cases, `QueryBuilder` in `<slug>.queries.ts` for complex ones |

## 2. Setup

Packages: `typeorm`, `@nestjs/typeorm`, `pg`, `typeorm-naming-strategies`, `uuid`.

```
src/infrastructure/database/
├── database.module.ts       TypeOrmModule.forRootAsync(databaseConfig), autoLoadEntities: true
├── data-source.ts           DataSource for the CLI (same options; entities + migrations globs)
├── base.entity.ts           BaseEntity, TenantEntity
├── transformers.ts          bigintToNumber, …
└── scoped.ts                scoped(access) helpers used by services
migrations/                  <timestamp>-<kebab-name>.ts
```

Options: `migrationsRun: false` (migrations run as a deploy step), `logging: ['error', 'warn']` (+ `query`
when `DB_LOG_QUERIES=true`), pool size from `DB_POOL_MAX`, `ssl` from `DB_SSL`.

Scripts (`apps/api/package.json`, proxied from root):
```json
"typeorm":     "typeorm-ts-node-commonjs -d src/infrastructure/database/data-source.ts",
"db:generate": "node scripts/db-generate.mjs",
"db:migrate":  "pnpm typeorm migration:run",
"db:revert":   "pnpm typeorm migration:revert"
```
`apps/api/scripts/db-generate.mjs <kebab-name>` validates the name and runs
`pnpm typeorm migration:generate migrations/<kebab-name>` (pnpm appends arguments, it can't place them
inside a path).
(Production runs the compiled `dist/` data source with `typeorm migration:run`.)

## 3. Base entities

```ts
// base.entity.ts
export abstract class BaseEntity {
  @PrimaryColumn('uuid') id: string = uuidv7();
  @CreateDateColumn({ type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updatedAt!: Date;
}

export abstract class TenantEntity extends BaseEntity {
  @Index() @Column('uuid') organizationId!: string;
}
```

```ts
// features/leads/entities/lead.entity.ts
@Entity('leads')
@Check(`stage IN (${LEAD_STAGES.map((s) => `'${s}'`).join(',')})`)
@Index(['organizationId', 'createdAt'])
export class Lead extends TenantEntity {
  @Column() name!: string;
  @Column({ length: 20 }) phone!: string;
  @Column({ type: 'text', default: 'new' }) stage!: LeadStage;
  @Column({ type: 'text', nullable: true }) source!: string | null;

  @Index() @Column({ type: 'uuid', nullable: true }) assignedToId!: string | null;
  @ManyToOne(() => User, { onDelete: 'SET NULL' }) assignedTo?: User;

  @VersionColumn() version!: number;
}
```
- Nullable columns are typed `T | null`, not optional.
- Every FK column is declared explicitly (`assignedToId`) **and** indexed. The relation property is for joins.
- Composite indexes match the most common list query (`organizationId` + sort column).

## 4. Queries

### 4.1 Always scoped
```ts
// service
async findOne(access: Access, id: string) {
  const lead = await this.leads.findOne({ where: { id, ...scoped(access, 'leads:read') } });
  if (!lead) throw new NotFoundError();
  return toLeadResponse(lead);
}
```
`scoped(access, permission)` returns `{ organizationId }` plus the scope filter (`assignedToId: userId` for
`assigned`, `createdById` for `own`…). For QueryBuilder use `applyScope(qb, 'lead', access, permission)`.
Never take `organizationId` from the request body or params.

### 4.2 Lists
```ts
// leads.queries.ts
export function leadListQuery(repo: Repository<Lead>, access: Access, q: LeadListQuery) {
  const qb = repo.createQueryBuilder('lead');
  applyScope(qb, 'lead', access, 'leads:read');
  if (q.q) qb.andWhere('(lead.name ILIKE :q OR lead.phone ILIKE :q)', { q: `%${q.q}%` });
  if (q.stage?.length) qb.andWhere('lead.stage IN (:...stage)', { stage: q.stage });
  applySort(qb, 'lead', q.sort ?? ['-createdAt'], LEAD_SORT_FIELDS);
  return paginate(qb, q);           // common/pagination → { data, meta }
}
```
- Parameters always (`:name`), never string interpolation of values.
- Sort fields come from an allow-list mapped to columns.
- Select only what the response needs for big tables (`qb.select([...])`).

### 4.3 Avoid N+1
Load relations with `leftJoinAndSelect` in the list query, or batch: collect IDs → one `In(ids)` query →
map. Never call the DB inside a `for` loop over results.

### 4.4 Transactions
```ts
await this.dataSource.transaction(async (em) => {
  const booking = await em.save(Booking, em.create(Booking, { ... }));
  await em.update(Slot, { id: slotId, organizationId }, { isBooked: true });
});
await this.queue.add(JOBS.sendBookingConfirmation, { bookingId });   // after commit
```
Inside a transaction, use only `em` (not injected repositories). Lock rows that decide a business rule
(`setLock('pessimistic_write')`) or rely on a unique constraint, e.g. one booking per slot.

### 4.5 Optimistic concurrency
`PATCH` bodies carry `version`. Update with `WHERE id = :id AND version = :version`; zero affected rows →
`ConflictError('VERSION_CONFLICT')`.

## 5. Migrations

1. Change the entity.
2. `pnpm db:generate <kebab-name>` (e.g. `add-source-to-leads`).
3. **Read the file.** Check: no unintended drops, defaults/backfills for `NOT NULL` on existing tables,
   indexes created, `down()` reverses `up()`.
4. Big tables: `CREATE INDEX CONCURRENTLY` (set `transaction = false` on that migration), add columns
   nullable first, backfill in batches (recipe "rename or remove a column").
5. `pnpm db:migrate`, run the tests, update `database-schema.md`.

Never edit a migration that has run anywhere but your machine. Data-only fixes are migrations too.

## 6. Rules

- Repositories are injected only in the owning feature's service/queries (`@InjectRepository(Lead)`).
- Another feature's data → call its service, not its repository.
- Map entities to contract responses in the service (`toLeadResponse`). `@ZodSerializerDto` strips the rest.
- No `find()` without `take` on tenant data. No `eager`, no `cascade: ['remove']`.
- Raw SQL (`query()`) only in `.queries.ts`, parameterized, with a comment why.
- Seeds create data through entities/factories, fictional only.

## 7. Testing

Integration tests run against real Postgres (Testcontainers) with the real migrations. Factories in
`test/factories/` use the repositories. Unit tests don't touch TypeORM; pure logic is extracted.

## 8. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| `bigint` comes back as a string | `pg` returns int8 as string | `transformer: bigintToNumber` |
| Migration generates drops you didn't expect | entity not loaded in `data-source.ts` glob | fix the glob, regenerate |
| Dates shift by hours | `timestamp` without time zone | always `timestamptz` |
| `updatedAt` not changing on `update()` | `update()` skips listeners in some cases | use `save()` or set it explicitly |
| Slow lists | missing composite index for filter + sort | add an index matching the query |

## 9. Version notes

TypeORM 0.3+: `DataSource` (no `Connection`/`getRepository` globals), `findOne({ where })` (no `findOne(id)`),
`findOneBy`. Postgres 18+ has a native `uuidv7()` that can be a column default; we still generate in the app
so IDs exist before insert and work on older Postgres.
