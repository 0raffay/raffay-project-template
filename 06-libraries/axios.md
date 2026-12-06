---
doc: axios
kind: rules
copy-to: docs/guidelines/libraries/axios.md
applies-to: apps/web (src/lib/api only)
read-when: changing the API client, auth refresh, error normalization, or calling an endpoint in a new way (upload, download)
---

# axios (API client)

One configured axios instance in `src/lib/api/`, the **only** place that imports axios (lint-enforced).
It attaches auth and org headers, refreshes the access token on 401, and turns every failure into an
`ApiError`. Feature services call it; nothing else does.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Base URL | `env.VITE_API_URL` (`/api`, same origin). Paths come from contracts (`leadsPaths.list()` → `/v1/leads`) |
| Timeout | 20s default; uploads/downloads set their own |
| Auth | `Authorization: Bearer <access token>` from the in-memory token store |
| Org | `X-Org-Id` from the active org (auth provider) on every request except `@NoOrg` routes (`/auth/*`, `/me`, org list) |
| Refresh | on 401 `TOKEN_EXPIRED`: one shared refresh call, then replay queued requests once |
| Query params | repeated keys for arrays (`status=a&status=b`), matching the contract list schemas |
| Errors | response interceptor rejects with `ApiError` (`error-handling-logging.md` §5.1) |
| Idempotency | `Idempotency-Key` added when a service passes `{ idempotent: true }` |
| Cancellation | services accept `signal` and pass it through (TanStack Query provides it) |

## 2. Files

```
src/lib/api/
├── client.ts          the instance + interceptors; exports `api`
├── auth-token.ts      in-memory access token store: get/set/clear + onChange
├── refresh.ts         single-flight refresh (bare axios instance, withCredentials)
├── api-error.ts       ApiError class + normalizeError(e)
├── error-messages.ts  code → friendly message/action
└── index.ts           exports api, ApiError, isApiError
```

## 3. The client

```ts
// client.ts (essentials)
export const api = axios.create({
  baseURL: env.VITE_API_URL,
  timeout: 20_000,
  withCredentials: true,
  paramsSerializer: { indexes: null },                       // status=a&status=b
  headers: { 'X-Requested-With': 'fetch' },
});

api.interceptors.request.use((config) => {
  const token = authToken.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const orgId = activeOrg.get();
  if (orgId && !config.skipOrg) config.headers['X-Org-Id'] = orgId;
  if (config.idempotent) config.headers['Idempotency-Key'] ??= crypto.randomUUID();
  return config;
});

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as RetriableConfig | undefined;
  const code = (error.response?.data as ApiErrorBody | undefined)?.code;
  if (error.response?.status === 401 && code === 'TOKEN_EXPIRED' && original && !original._retried) {
    original._retried = true;
    await refreshAccessToken();                              // single-flight; throws → signed out
    return api(original);
  }
  throw normalizeError(error);
});
```
`skipOrg`, `idempotent` and `_retried` are declared by augmenting `AxiosRequestConfig` in `client.ts`.

```ts
// refresh.ts
let inFlight: Promise<string> | null = null;
export function refreshAccessToken() {
  inFlight ??= bare.post<{ accessToken: string }>('/v1/auth/refresh')
    .then((r) => { authToken.set(r.data.accessToken); return r.data.accessToken; })
    .catch((e) => { authToken.clear(); authEvents.emit('signed-out'); throw normalizeError(e); })
    .finally(() => { inFlight = null; });
  return inFlight;
}
```
The refresh call uses a **separate bare instance** (no interceptors), so it can never loop.

## 4. Services

```ts
// features/leads/api/leads.service.ts
export const leadsService = {
  list: (params: LeadListQuery, signal?: AbortSignal) =>
    api.get<LeadListResponse>(leadsPaths.list(), { params, signal }).then((r) => r.data),
  create: (input: CreateLeadInput) =>
    api.post<Lead>(leadsPaths.list(), input).then((r) => r.data),
  assign: (id: string, input: AssignLeadInput) =>
    api.post<Lead>(leadsPaths.assign(id), input, { idempotent: true }).then((r) => r.data),
};
```
- Return `r.data`, typed with contract types. No `try/catch` (errors flow to TanStack Query as `ApiError`).
- No URL strings in services: use the contract path builders.
- Downloads: `responseType: 'blob'` + a helper that saves with the filename from `Content-Disposition`.
- Uploads to storage targets use the URL and headers the API returned (`file-storage.md`), with
  `onUploadProgress`, **without** the `Authorization` header when the target is S3.

## 5. Rules

- Only `src/lib/api/` imports axios. Only services call `api`.
- Never store the access token in `localStorage`/`sessionStorage` or a cookie readable by JS.
- Never retry non-idempotent requests automatically, except the single replay after a token refresh.
- Never read `error.response` in features. Use `ApiError` (`code`, `status`, `details`, `requestId`).

## 6. Testing

MSW intercepts requests at the network level, so tests exercise the real client and interceptors. Test
the client itself once: token attached, org header attached, refresh-and-replay on `TOKEN_EXPIRED`,
concurrent 401s trigger one refresh, refresh failure signs out, errors normalized.

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| API rejects array filters | axios sends `status[]=a` | `paramsSerializer: { indexes: null }` |
| Infinite refresh loop | refresh request goes through the main instance | bare instance for refresh |
| Several refresh calls at once | no single-flight | shared `inFlight` promise |
| Upload to S3 fails with 400/403 | extra `Authorization` or wrong `Content-Type` header | use exactly the returned headers |
| Requests keep running after leaving a page | `signal` not passed | accept and pass `signal` in services |
