---
doc: zod
kind: rules
copy-to: docs/guidelines/libraries/zod.md
applies-to: packages/contracts, apps/api (nestjs-zod), apps/web (forms, search params, env)
read-when: writing or changing a schema, a DTO, a form validator or a search-param schema
---

# Zod (+ nestjs-zod)

Zod schemas in `packages/contracts` are **the single source of truth** for everything that crosses the
wire. The API validates requests and serializes responses with them, the web types its calls, forms and
URL search params with them, and Swagger is generated from them.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Version | latest major (Zod 4 API: top-level `z.email()`, `z.uuid()`, `z.iso.datetime()`, `error` param) |
| Where | `packages/contracts/src/<slug>/<slug>.schemas.ts` (+ `.enums.ts`, `.events.ts`) |
| API integration | `nestjs-zod`: `createZodDto`, global `ZodValidationPipe`, `ZodSerializerInterceptor` + `@ZodSerializerDto` |
| Types | `z.infer` exported next to the schema. Never hand-written duplicates |
| Enums | `as const` arrays + `z.enum(ARRAY)`. No TS `enum`, no `z.nativeEnum` |
| Unknown keys | objects strip unknown keys (default). Use `z.strictObject` only for webhook/config inputs where extra keys signal a bug |
| Dates on the wire | strings (`z.iso.datetime()`, `z.iso.date()`), never `z.date()` in contracts |

## 2. Naming

| Thing | Name | Example |
|---|---|---|
| Resource (response) | `<entity>Schema` | `leadSchema` |
| Create / update body | `create<Entity>Schema` / `update<Entity>Schema` | `createLeadSchema` |
| Action body | `<verb><Entity>Schema` | `assignLeadSchema` |
| List query | `<entity>ListQuerySchema` | `leadListQuerySchema` |
| List response | `<entity>ListResponseSchema` | `leadListResponseSchema` |
| Types | PascalCase, `Input` suffix for bodies | `Lead`, `CreateLeadInput`, `LeadListQuery` |
| Event payload | `<resource><PastVerb>EventSchema` | `leadCreatedEventSchema` |

## 3. Building schemas

```ts
// common/primitives.ts
export const idSchema = z.uuid();
export const emailSchema = z.email().trim().toLowerCase();
export const phoneSchema = z.string().regex(/^\+[1-9]\d{6,14}$/, { error: 'Use international format, like +923001234567' });
export const timestampSchema = z.iso.datetime({ offset: false });
export const dateSchema = z.iso.date();
export const moneySchema = z.object({ amount: z.int().nonnegative(), currency: z.string().length(3) });
```

Derive, don't repeat:
```ts
export const createLeadSchema = leadSchema.pick({ name: true, phone: true, source: true });
export const updateLeadSchema = createLeadSchema.partial().extend({ version: z.int() });
```

Rules for request schemas:
- Trim strings users type (`z.string().trim().min(1)`), set `max()` on every free-text field.
- Optional vs nullable: body fields the client may omit → `.optional()`; fields that can be cleared →
  `.nullable()`. Responses always send nullable fields as `null` (`api-contract.md` §2).
- Cross-field rules with `.refine` / `.superRefine` + `path`, so the error lands on the right field:
  ```ts
  .refine((v) => v.endsAt > v.startsAt, { path: ['endsAt'], error: 'End time must be after the start time' })
  ```
- Error messages are user-facing (DESIGN.md voice). Defaults are fine for generic cases.

## 4. Query strings

Query params arrive as strings (and repeated keys as arrays). List query schemas coerce:
```ts
const toArray = <T extends z.ZodType>(s: T) => z.preprocess((v) => (v === undefined ? v : [v].flat()), z.array(s));

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export const leadListQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  stage: toArray(leadStageSchema).optional(),
  sort: sortSchema(['createdAt', 'name']).optional(),
});
```
The web uses the **same** schema in the route's `validateSearch`, so URL state and API query can't drift.

## 5. Transforms: input vs output

A schema with `.default()`, `.transform()` or `z.coerce` has different input and output types.
- `z.input<typeof s>` = what the client sends / the form holds. `z.output<typeof s>` (= `z.infer`) = after parsing.
- Forms use the **input** type for their default values.
- Keep transforms simple and **pure** (trim, lowercase, coerce). No business logic, no I/O in contracts.
- Response schemas have no transforms (they describe exactly what's sent).

## 6. API side (nestjs-zod)

```ts
// setup.ts
app.useGlobalPipes(new ZodValidationPipe());
app.useGlobalInterceptors(new ZodSerializerInterceptor(app.get(Reflector)));

// dto/create-lead.dto.ts
export class CreateLeadDto extends createZodDto(createLeadSchema) {}
export class LeadDto extends createZodDto(leadSchema) {}
export class LeadListQueryDto extends createZodDto(leadListQuerySchema) {}
```
- `@Body() body: CreateLeadDto`, `@Query() query: LeadListQueryDto`, `@Param('id', ParseUUIDPipe) id: string`.
- Every handler that returns data has `@ZodSerializerDto(LeadDto)` (or `[LeadDto]` / the list DTO).
- Validation failures become `400 VALIDATION_FAILED` with `details[] = { path, code, message }` in the
  exception filter (`error-handling-logging.md` §2.2).
- The env schema (`src/env.ts`) is plain Zod, not a DTO.

## 7. Web side

- Service return types: `z.infer` types from contracts. Don't `parse` responses at runtime by default (the
  API already serialized them through the schema). Parse only data from outside our API.
- Forms: the create/update schema is the validator (`libraries/tanstack-form.md`).
- `src/env.ts`: `envSchema.parse(import.meta.env)`.

## 8. Rules

- Contracts import only `zod`. No Nest, React or ORM code.
- A schema change is a contract change: api + web follow **in the same commit** (`api-contract.md` §8).
- Don't export internal helpers from `index.ts` unless both apps use them.
- Unit-test refinements and tricky schemas in `packages/contracts` (`*.test.ts`).

## 9. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| `"false"` query param parsed as `true` | `z.coerce.boolean()` uses JS truthiness | `z.enum(['true','false']).transform(v => v === 'true')` |
| Single `?stage=new` fails array validation | one value arrives as a string | `toArray()` preprocess |
| Form default values type error | using `z.infer` (output) for a schema with defaults | use `z.input` |
| Refine error shows on the form, not a field | missing `path` | add `path: ['field']` |
| Swagger shows `{}` for a schema | schema built with transforms/preprocess Swagger can't express | document with a plain response schema; keep transforms on inputs only |

## 10. Version notes

Zod 4 changed: string formats are top-level (`z.email()`, `z.uuid()`, `z.iso.datetime()`; the old
`z.string().email()` is deprecated), `message` → `error` param, `z.int()` exists, `.strict()` →
`z.strictObject()`, error map/`ZodError` formatting APIs changed (`z.treeifyError`, `z.prettifyError`).
Use the installed nestjs-zod version's docs for the setup names; they changed between majors.
