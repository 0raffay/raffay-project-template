---
doc: swagger
kind: rules
copy-to: docs/guidelines/libraries/swagger.md
applies-to: apps/api
read-when: adding or changing an endpoint (its docs are part of done), or changing API setup
---

# Swagger / OpenAPI

The API's endpoint docs **are** the OpenAPI document, generated from the contract Zod schemas through
`nestjs-zod` DTOs. There is no hand-written endpoint documentation anywhere else (`docs-system.md`). An
endpoint without a summary, tags and its responses isn't done.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Library | `@nestjs/swagger` + `nestjs-zod` (`cleanupOpenApiDoc`) |
| UI | `/api/docs` (Swagger UI), JSON at `/api/docs-json` |
| Availability | on in local/test/staging; production only when `SWAGGER_ENABLED=true` (then behind platform-admin basic auth or IP allow-list in Caddy) |
| Grouping | one tag per feature slug (`@ApiTags('leads')`) |
| Auth in UI | bearer access token (`addBearerAuth`) + `X-Org-Id` header parameter |
| Errors | every endpoint lists its error responses with the `apiErrorSchema` |
| Export | `pnpm --filter @<project>/api openapi:export` writes `openapi.json` (CI artifact; for integrations and client generation if ever needed) |

## 2. Setup (`src/setup.ts`)

```ts
if (config.swaggerEnabled) {
  const doc = new DocumentBuilder()
    .setTitle('<Product> API')
    .setVersion(config.appVersion)
    .addBearerAuth()
    .addGlobalParameters({ name: 'X-Org-Id', in: 'header', required: false, schema: { type: 'string', format: 'uuid' } })
    .build();
  const document = cleanupOpenApiDoc(SwaggerModule.createDocument(app, doc));
  SwaggerModule.setup('api/docs', app, document, { swaggerOptions: { persistAuthorization: true } });
}
```

## 3. Per endpoint

```ts
@ApiTags('leads')
@ApiBearerAuth()
@Controller(LEADS_ROUTES.base)
export class LeadsController {
  @Post()
  @RequirePermission('leads:create')
  @ApiOperation({ summary: 'Create a lead' })
  @ApiCreatedResponse({ type: LeadDto })
  @ApiErrors(400, 401, 403, 409)
  @ZodSerializerDto(LeadDto)
  create(@Body() body: CreateLeadDto, @CurrentAccess() access: Access) { … }

  @Post(LEADS_ROUTES.assign)
  @RequirePermission('leads:assign')
  @ApiOperation({ summary: 'Assign a lead to a member', description: 'Only active members of the same organization.' })
  @ApiOkResponse({ type: LeadDto })
  @ApiErrors(400, 401, 403, 404, 422)
  …
}
```

- `summary`: imperative, ≤ 60 chars. `description` only for rules a client must know (limits, side effects,
  idempotency).
- Success decorator matches the status: `@ApiOkResponse` 200, `@ApiCreatedResponse` 201,
  `@ApiNoContentResponse` 204, `@ApiAcceptedResponse` 202.
- `@ApiErrors(...statuses)` (`common/errors/api-errors.decorator.ts`) adds each status with the
  `apiErrorSchema` and the common codes for that status. Business-rule codes: `@ApiErrors(422)` plus a
  `description` listing them.
- Public endpoints: no `@ApiBearerAuth()`. Endpoints with `Idempotency-Key`: `@ApiHeader({ name: 'Idempotency-Key', required: false })`.
- Lists use the list response DTO, so `data` and `meta` appear in the docs.
- File uploads (`multipart`) use `@ApiConsumes('multipart/form-data')` + `@ApiBody` (rare; see file-storage).

## 4. Rules

- Docs come from DTOs built from contracts. Never `@ApiProperty` on hand-written classes that duplicate a
  contract schema.
- Add `.describe('…')` / `.meta({ example })` on contract fields whose meaning isn't obvious from the
  name (units, formats). That text shows up in Swagger.
- Webhooks and platform routes are documented too (tag `webhooks`, `platform`).
- Check `/api/docs` after adding an endpoint: request, response, errors and auth look right.

## 5. Testing

An e2e test fetches `/api/docs-json` and asserts that every route registered in Nest appears in the
document with a summary and at least one error response. It catches undocumented endpoints in CI.

## 6. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Schemas appear empty or duplicated | missing `cleanupOpenApiDoc` | wrap the document with it |
| Query params show as one object | query DTO not from `createZodDto` | use the list query DTO |
| Swagger UI forgets the token on reload | default option | `persistAuthorization: true` |
| Docs reachable in production | `SWAGGER_ENABLED` left on | off by default; production validation warns |

## 7. Version notes

`nestjs-zod` setup names (`cleanupOpenApiDoc`, older `patchNestJsSwagger`) changed between majors. Follow
the installed version's README.
