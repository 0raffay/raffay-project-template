---
doc: api-contract
kind: rules
copy-to: docs/guidelines/api-contract.md
applies-to: packages/contracts, apps/api controllers, apps/web services
read-when: adding or changing any endpoint, request, response or realtime event
---

# API Contract

One REST API, consumed by our own web app. The contract lives in **`packages/contracts`** as Zod
schemas: the API validates and serializes with them, the web types its calls and forms with them, and
Swagger is generated from them. **Change the contract first. Both apps follow in the same commit.**

---

## 1. Shape of the API

| Rule | Decision |
|---|---|
| Style | REST + JSON over HTTPS |
| Base path | `/api/v1` (URI versioning) |
| Resource paths | kebab-case, **plural** nouns: `/api/v1/booking-slots/:id` |
| Nesting | at most one level, only for true ownership: `/bookings/:id/payments` |
| Non-CRUD actions | `POST` to a verb sub-path: `/leads/:id/assign`, `/bookings/:id/cancel` |
| JSON field names | **camelCase** (the DB stays snake_case; mapping happens in the service/entity) |
| IDs | UUID v7 strings |
| Public (no-login) routes | `/api/v1/public/...` |
| Platform (internal team) routes | `/api/v1/platform/...` |
| Webhooks | `/api/v1/webhooks/<provider>` |
| Health | `GET /api/health` (public, unversioned) |

### Methods and status codes

| Operation | Method | Success | Body |
|---|---|---|---|
| List | `GET /things` | 200 | `{ data: Thing[], meta }` |
| Get one | `GET /things/:id` | 200 | `Thing` |
| Create | `POST /things` | **201** | `Thing` (the created resource) |
| Partial update | `PATCH /things/:id` | 200 | `Thing` |
| Replace singleton settings | `PUT /things/settings` | 200 | `Settings` |
| Delete | `DELETE /things/:id` | **204** | none |
| Action | `POST /things/:id/<verb>` | 200 (or 202 if queued) | result or `Thing` |
| Long-running work | `POST …` | **202** | `{ jobId }` (progress via realtime event or `GET /jobs/:id`) |

---

## 2. Data formats

| Kind | Format | Example |
|---|---|---|
| Timestamp | ISO 8601 **UTC** with `Z` | `"2026-12-06T09:30:00.000Z"` |
| Calendar date (no time) | `YYYY-MM-DD` | `"2026-12-24"` |
| Local time of day | `HH:mm` (+ the organization's IANA timezone on the org) | `"09:30"` |
| Money | **integer minor units + ISO currency** | `{ "amount": 150000, "currency": "PKR" }` |
| Phone | E.164 | `"+923001234567"` |
| Enums | lowercase snake strings, defined in contracts | `"no_show"` |
| Booleans | `true`/`false`, named `isX` / `hasX` | `"isActive": true` |
| Empty values | nullable fields are **present as `null`**, never omitted. Arrays are `[]`, never `null`. | |

Time zones: store and send UTC. Show times in the **organization's** timezone (or the viewer's, when the
business specs say so). Business rules that depend on a local day (for example "remind the day before")
compute in the org timezone on the server.

---

## 3. Lists: pagination, filtering, sorting

**Offset pagination** (default, for tables):
`GET /leads?page=2&pageSize=20` → `meta: { page, pageSize, total, totalPages }`.
`pageSize` defaults to 20, with a max of 100.

**Cursor pagination** (feeds, inboxes, activity logs, anything append-heavy):
`GET /messages?cursor=<opaque>&limit=50` → `meta: { nextCursor: string | null }`.

| Need | Query convention |
|---|---|
| Free-text search | `q=ali` |
| Field filter | `status=new` · multiple values repeat the key: `status=new&status=contacted` |
| Ranges | `createdFrom=…&createdTo=…`, `amountMin=…&amountMax=…` |
| Relations | `assignedToId=<uuid>`, `assignedToId=me` (special value) |
| Sorting | `sort=-createdAt,name` (`-` = descending), allow-listed fields only |
| Field expansion | not supported. Design the response for the screen that needs it. |

The list query schema for each resource lives in contracts (`leadListQuerySchema`) and is reused for the
web's search-param validation, so URL filters and API filters are the same object.

---

## 4. Errors

Every non-2xx response has the **same shape** (`apiErrorSchema` in contracts):

```json
{
  "statusCode": 422,
  "code": "BOOKING_SLOT_TAKEN",
  "message": "That time slot was just booked. Pick another one.",
  "details": [{ "path": "startsAt", "code": "slot_taken", "message": "Slot unavailable" }],
  "requestId": "01JF…"
}
```

| Status | When | `code` examples |
|---|---|---|
| 400 | Request failed schema validation | `VALIDATION_FAILED` (with `details[]` per field) |
| 401 | No or invalid session | `UNAUTHENTICATED`, `TOKEN_EXPIRED` |
| 403 | Authenticated but not allowed | `FORBIDDEN`, `EMAIL_NOT_VERIFIED`, `MFA_REQUIRED`, `READ_ONLY_IMPERSONATION` |
| 404 | Not found **or in another tenant** | `NOT_FOUND` |
| 409 | Conflict with current state | `ALREADY_EXISTS`, `VERSION_CONFLICT` |
| 422 | Valid request that breaks a business rule | `BOOKING_SLOT_TAKEN`, `PLAN_LIMIT_REACHED` |
| 429 | Rate limited | `RATE_LIMITED` (+ `Retry-After` header) |
| 500 | Unexpected | `INTERNAL_ERROR` (message is generic; details only in logs, linked by `requestId`) |
| 502/503 | Upstream provider down | `PROVIDER_UNAVAILABLE` |

- **Error codes are an enum in contracts** (`packages/contracts/src/common/error-codes.ts`). The web maps
  codes to friendly messages and actions. Never parse `message`.
- `message` is safe to show to users, written in plain words (DESIGN.md §14 voice).
- Never leak stack traces, SQL, or whether another tenant's record exists.
- Mechanism (AppError, the filter, logging): `03-architecture/error-handling-logging.md`.

---

## 5. Writes: safety rules

- **Idempotency:** `POST` endpoints that create money movements, bookings or outbound messages accept an
  `Idempotency-Key` header (UUID). The API stores the key + response for 24h (Redis) and replays the same
  response for a repeat. The web sends one for those calls automatically.
- **Optimistic concurrency** (records edited by several people, such as settings, schedules or brand profile):
  the entity has a `version` column. `PATCH` must include `version`. A mismatch returns `409 VERSION_CONFLICT`
  and the UI offers "reload".
- **Bulk operations:** `POST /things/bulk-<verb>` with `{ ids: [...] (max 100), ... }` → 200 with
  `{ succeeded: [ids], failed: [{ id, code, message }] }`. Never a partial silent success.
- **Soft delete** where the business needs history or undo (`deleted_at`). Default lists exclude deleted rows.
- **File uploads:** never stream large files through JSON. Use the upload flow in `06-libraries/file-storage.md`
  (`POST /uploads` → upload URL → attach the returned `fileId`).

---

## 6. Defining an endpoint (the recipe)

### 6.1 Contracts: `packages/contracts/src/leads/`

```ts
// leads.enums.ts
export const LEAD_STAGES = ['new', 'contacted', 'booked', 'paid', 'lost'] as const;
export const leadStageSchema = z.enum(LEAD_STAGES);

// leads.schemas.ts
export const leadSchema = z.object({
  id: idSchema,
  name: z.string(),
  phone: phoneSchema,
  stage: leadStageSchema,
  source: z.string().nullable(),
  assignedToId: idSchema.nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
export const createLeadSchema = leadSchema.pick({ name: true, phone: true, source: true });
export const updateLeadSchema = createLeadSchema.partial().extend({ stage: leadStageSchema.optional() });
export const leadListQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().optional(),
  stage: z.array(leadStageSchema).optional(),
  sort: sortSchema(['createdAt', 'name']).optional(),
});
export const leadListResponseSchema = paginatedResponse(leadSchema);

export type Lead = z.infer<typeof leadSchema>;
export type CreateLeadInput = z.infer<typeof createLeadSchema>;
// …

// leads.routes.ts
export const LEADS_ROUTES = {
  base: 'leads',
  byId: ':id',
  assign: ':id/assign',
} as const;
export const leadsPaths = {
  list: () => '/v1/leads',
  detail: (id: string) => `/v1/leads/${id}`,
  assign: (id: string) => `/v1/leads/${id}/assign`,
};
```

### 6.2 API: DTOs + controller

```ts
// dto/create-lead.dto.ts
export class CreateLeadDto extends createZodDto(createLeadSchema) {}
export class LeadDto extends createZodDto(leadSchema) {}

// leads.controller.ts
@ApiTags('leads')
@Controller(LEADS_ROUTES.base)
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Post()
  @RequirePermission('leads:create')
  @ZodSerializerDto(LeadDto)                       // response is serialized THROUGH the schema
  create(@Body() body: CreateLeadDto, @CurrentAccess() access: Access) {
    return this.leads.create(access, body);
  }
}
```

- **Every endpoint serializes its response through the contract schema** (`@ZodSerializerDto`).
  Unknown fields are stripped, so an entity can never leak `passwordHash` or internal columns.
- Swagger docs come from the same DTOs. Add `@ApiOperation({ summary })` and error responses per endpoint.

### 6.3 Web: service + keys + hooks

```ts
// features/leads/api/leads.service.ts
export const leadsService = {
  list: (params: LeadListQuery) => api.get<LeadListResponse>(leadsPaths.list(), { params }).then(r => r.data),
  create: (input: CreateLeadInput) => api.post<Lead>(leadsPaths.list(), input).then(r => r.data),
};
// leads.keys.ts → leadsKeys.list(params) ; leads.api.ts → useLeads(params), useCreateLead()
```

---

## 7. Realtime events (WebSocket)

- Event names are `<resource>.<past-tense-verb>`: `lead.created`, `message.received`, `booking.cancelled`.
- Payload schemas live in contracts (`<slug>.events.ts`) next to the REST schemas.
- Rooms: `org:<orgId>` (whole tenant), `user:<userId>` (personal). Clients never pick rooms; the server
  joins them after auth.
- Events carry the **changed resource** (same schema as REST) or just its `id` when the payload would be
  large. The web then updates or invalidates the TanStack Query cache.
- Details: `06-libraries/websockets.md`.

---

## 8. Versioning & change rules

- Our web app is the main client and ships with the API. Contract changes go into **one commit** across
  contracts, api and web, so breaking changes inside `v1` are allowed **for internal endpoints**.
- **Public, webhook-facing or third-party-consumed endpoints** (`/public/*`, documented integrations) are
  stable: only add optional fields. A breaking change requires `/v2` for that route and a deprecation period.
- Removing a field: stop using it in the web first, then remove it from contracts and the API.
- Every contract change updates the feature's `feature-plan.md` §7 (if routes changed) and Swagger is
  regenerated automatically.

---

## 9. Checklist for a new or changed endpoint

- [ ] Request, query and response schemas in contracts. Path constants in `<slug>.routes.ts`.
- [ ] Controller: `@RequirePermission`/`@Public`, `@ZodSerializerDto`, Swagger summary.
- [ ] Correct status code (201 create, 204 delete, 202 queued).
- [ ] Lists are paginated, filters/sort allow-listed, scope applied (auth-security §6).
- [ ] Error cases use contract error codes. Business-rule failures return 422.
- [ ] Idempotency key for money, booking and message creation. `version` for concurrently-edited records.
- [ ] e2e tests: success, validation (400), auth (401/403), not found / cross-tenant (404), the main business rule (422).
- [ ] Web service + keys + hooks use contract types. No hand-written duplicate types.
- [ ] `feature-plan.md` §7 Endpoints updated.
