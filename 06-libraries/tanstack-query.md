---
doc: tanstack-query
kind: rules
copy-to: docs/guidelines/libraries/tanstack-query.md
applies-to: apps/web
read-when: fetching or changing server data in the web app
---

# TanStack Query

TanStack Query holds **all server data** in the web app. Components never fetch directly, never copy
query data into `useState` or context, and never hand-write cache keys. Each feature exposes typed hooks
from `<slug>.api.ts`.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Client | one `QueryClient` in `src/lib/query-client.ts`, provided at the root and passed into the router context |
| Defaults | `staleTime: 30s`, `gcTime: 5 min`, `refetchOnWindowFocus: true`, query retry per §2, mutation retry off |
| Keys | factories in `<slug>.keys.ts`. Never inline arrays |
| Hooks | `<slug>.api.ts`: `queryOptions` objects + hooks (`useLeads`, `useLead`, `useCreateLead`) |
| Loading data for a route | route `loader` calls `queryClient.ensureQueryData(options)`; the page uses `useQuery`/`useSuspenseQuery` with the same options |
| Errors | queries → the screen's error state; mutations → global toast unless `meta.errorHandled` |
| Tenant switch / logout | `queryClient.clear()` (no data from one org may show in another) |
| Devtools | `@tanstack/react-query-devtools` in development only |

## 2. Query client

```ts
// lib/query-client.ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => failureCount < 2 && isRetryable(error),   // NETWORK_ERROR, TIMEOUT, 5xx
    },
    mutations: { retry: false },
  },
  mutationCache: new MutationCache({
    onError: (error, _vars, _ctx, mutation) => {
      if (mutation.meta?.errorHandled) return;
      if (isApiError(error) && error.status === 401) return;                     // auth flow handles it
      toast.error(errorMessage(error));
    },
  }),
});
```
Declare `meta` types once with `declare module '@tanstack/react-query' { interface Register { mutationMeta: { errorHandled?: boolean } } }`.

## 3. Keys

```ts
// features/leads/api/leads.keys.ts
export const leadsKeys = {
  all: ['leads'] as const,
  lists: () => [...leadsKeys.all, 'list'] as const,
  list: (params: LeadListQuery) => [...leadsKeys.lists(), params] as const,
  details: () => [...leadsKeys.all, 'detail'] as const,
  detail: (id: string) => [...leadsKeys.details(), id] as const,
};
```
Hierarchical, so `invalidateQueries({ queryKey: leadsKeys.lists() })` hits every list variant.

## 4. Queries

```ts
// features/leads/api/leads.api.ts
export const leadListOptions = (params: LeadListQuery) => queryOptions({
  queryKey: leadsKeys.list(params),
  queryFn: ({ signal }) => leadsService.list(params, signal),
  placeholderData: keepPreviousData,                         // no flash between pages/filters
});
export const leadOptions = (id: string) => queryOptions({
  queryKey: leadsKeys.detail(id),
  queryFn: ({ signal }) => leadsService.get(id, signal),
});

export const useLeads = (params: LeadListQuery) => useQuery(leadListOptions(params));
export const useLead = (id: string) => useQuery(leadOptions(id));
```
- Pages render the four states from the query: `isPending` → skeleton, `isError` → error state with
  `refetch`, empty data → empty state, else content. `isFetching` (background) → subtle indicator only.
- Dependent queries: `enabled: !!id`. Derived values: `select` or compute in render. Never `useEffect` to
  copy data.
- Cursor lists: `useInfiniteQuery` with `getNextPageParam: (last) => last.meta.nextCursor ?? undefined`.

## 5. Mutations

```ts
export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: leadsService.create,
    onSuccess: (lead) => {
      qc.setQueryData(leadsKeys.detail(lead.id), lead);
      return qc.invalidateQueries({ queryKey: leadsKeys.lists() });
    },
  });
}
```
- After a write: put the returned resource into its detail key and invalidate the affected lists. Return
  the invalidation promise so `isPending` covers the refetch.
- Forms that show errors inline: `useMutation({ ..., meta: { errorHandled: true } })`.
- Success toasts are triggered in the component (`mutate(input, { onSuccess: () => toast.success(...) })`),
  where the copy belongs.
- **Optimistic updates** only for instant-feel interactions (toggles, reordering, marking read): update in
  `onMutate`, roll back in `onError`, invalidate in `onSettled`. Not for creates with server-made fields.
- Cross-feature effects (assigning a lead changes a member's counts): invalidate those keys too, using the
  other feature's exported keys.

## 6. Rules

- One source of truth per piece of server data: the cache. Forms initialize from it, they don't sync to it.
- Never put a `queryClient.fetchQuery` in a component body. Use hooks or route loaders.
- Realtime events update/invalidate the cache (`websockets.md`); they don't hold separate state.
- `queryClient.clear()` on org switch and logout, before navigating.
- Polling (`refetchInterval`) only for things without realtime events, and stop it when the tab is hidden
  (default `refetchIntervalInBackground: false`).

## 7. Testing

`renderWithProviders` creates a fresh `QueryClient` per test (`retry: false`, `gcTime: Infinity`). MSW
provides responses. Assert the UI (loading → data, error state, invalidation after a mutation), not the
cache internals.

## 8. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| List doesn't update after create | wrong/missing invalidation key | invalidate `keys.lists()` |
| Table flashes empty on page change | new key with no data | `placeholderData: keepPreviousData` |
| Other org's data shows after switching | cache not cleared | `queryClient.clear()` on switch |
| Infinite render / refetch loop | params object created inline with unstable values inside the key | build params from route search (stable) |
| Error toast **and** inline error | mutation without `meta.errorHandled` | set it for inline-error forms |

## 9. Version notes

v5: single object signature (`useQuery({ queryKey, queryFn })`), `isPending` replaces `isLoading` for
"no data yet", `gcTime` replaces `cacheTime`, `placeholderData: keepPreviousData` replaces
`keepPreviousData: true`, `queryOptions()` helper for shared options.
