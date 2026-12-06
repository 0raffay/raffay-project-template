---
doc: websockets
kind: rules
copy-to: docs/guidelines/libraries/websockets.md
applies-to: apps/api, apps/web
read-when: adding a realtime event, or changing socket setup
---

# WebSockets (socket.io)

Realtime is **server → client notifications** that something changed: a new message, a lead moved, a
job finished. The REST API stays the way to read and write data. Events carry the changed resource (or
just its id) so the web can update its TanStack Query cache.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Library | `socket.io` via `@nestjs/websockets` + `@nestjs/platform-socket.io`; `socket.io-client` on the web |
| Direction | server → client for data events. Client → server only for room membership (`org.join`) and presence-type features (typing) if the specs need them |
| Path | `/socket.io` on the API origin (Caddy proxies it with the API) |
| Auth | access token in the handshake (`auth: { token }`), verified in a socket middleware |
| Rooms | `user:<userId>` (joined on connect), `org:<orgId>` (joined after `org.join` + membership check). Clients never join rooms directly |
| Multi-instance | `@socket.io/redis-adapter`. Separate worker containers emit with `@socket.io/redis-emitter` |
| Event names | `<resource>.<past-verb>` (`lead.created`), payload schemas in contracts `<slug>.events.ts` |

## 2. Where code lives

```
apps/api/src/infrastructure/realtime/
└── redis-io.adapter.ts        Redis adapter wiring (used in setup.ts)
apps/api/src/features/realtime/ (a feature, because it uses the auth and members services)
├── realtime.module.ts         exports RealtimeService
├── realtime.gateway.ts        the ONE gateway: connection auth, org.join/org.leave, disconnect
└── realtime.service.ts        toOrg(orgId).emit(event, payload) / toUser(userId).emit(...), validates payloads
apps/web/src/lib/socket.ts      singleton client, connect/reconnect with the current access token
apps/web/src/hooks/use-realtime-event.ts
```
Features don't create gateways for data events. They call `RealtimeService`. A feature gateway
(`<slug>.gateway.ts`) is only for client → server interactions specific to that feature.

## 3. Server

```ts
// realtime.gateway.ts (essentials)
@WebSocketGateway({ cors: { origin: config.web.url, credentials: true } })
export class RealtimeGateway implements OnGatewayConnection {
  async handleConnection(socket: Socket) {
    const user = await this.auth.verifyAccessToken(socket.handshake.auth.token).catch(() => null);
    if (!user) return socket.disconnect(true);
    socket.data.userId = user.id;
    await socket.join(`user:${user.id}`);
  }

  @SubscribeMessage('org.join')
  async joinOrg(@ConnectedSocket() socket: Socket, @MessageBody() body: unknown) {
    const { orgId } = orgJoinSchema.parse(body);
    if (!(await this.members.isActiveMember(socket.data.userId, orgId))) throw new WsException('FORBIDDEN');
    for (const room of socket.rooms) if (room.startsWith('org:')) await socket.leave(room);
    await socket.join(`org:${orgId}`);
  }
}
```

```ts
// in a feature service, after the transaction commits
this.realtime.toOrg(access.orgId).emit(LEAD_EVENTS.created, toLeadResponse(lead));
```
`RealtimeService.emit` parses the payload with the event's contract schema (catches drift early).

### Scoped data
When a resource is only visible to some members (scope `own`/`assigned`, field-level rules), **don't
broadcast its content to the org room**. Send `{ id }` only (the client refetches through REST, which
enforces permissions) or emit to the specific `user:<id>` rooms that may see it.

### Token expiry
The socket is authenticated at connect time. On logout or membership removal, the server disconnects that
user's sockets (`toUser(id).disconnectSockets()`). The web reconnects with a fresh token after a refresh.

## 4. Web

```ts
// hooks/use-realtime-event.ts
export function useRealtimeEvent<E extends RealtimeEventName>(event: E, handler: (p: RealtimePayload<E>) => void) {
  const socket = useSocket();
  const handlerRef = useLatest(handler);
  useEffect(() => {
    const listener = (p: RealtimePayload<E>) => handlerRef.current(p);
    socket.on(event, listener);
    return () => { socket.off(event, listener); };
  }, [socket, event]);
}

// features/leads/hooks/use-leads-realtime.ts
export function useLeadsRealtime() {
  const qc = useQueryClient();
  useRealtimeEvent(LEAD_EVENTS.created, () => qc.invalidateQueries({ queryKey: leadsKeys.lists() }));
  useRealtimeEvent(LEAD_EVENTS.updated, (lead) => {
    qc.setQueryData(leadsKeys.detail(lead.id), lead);
    qc.invalidateQueries({ queryKey: leadsKeys.lists() });
  });
}
```
- `SocketProvider` connects after login, emits `org.join` whenever the active org changes, disconnects on
  logout.
- On reconnect, invalidate active queries for the screen (events may have been missed while offline).
- Show a subtle "reconnecting" state only if the specs make realtime critical (e.g. a live inbox).

## 5. Rules

- Emit **after** commit. Never emit from inside a transaction.
- Events are hints, not the source of truth: the UI must still be correct after a refresh without them.
- Payloads small: the resource schema or `{ id }`. No secrets, no data another member can't see.
- Every event is listed in the feature's §7 Realtime, with its room.

## 6. Testing

- e2e: connect a `socket.io-client` to the test app as two users in different orgs; perform the REST action;
  assert the right socket received the event and the other didn't.
- Web: component tests don't need sockets. Test `use-<slug>-realtime` handlers by calling them with a
  payload and checking the query cache.

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Events received by only some users | multiple api instances without the Redis adapter | `RedisIoAdapter` in `setup.ts` |
| Events from workers never arrive | worker container has no socket server | `@socket.io/redis-emitter` in `RealtimeService` when `PROCESS_ROLE=worker` |
| Connection fails behind Caddy | WebSocket upgrade not proxied / wrong path | proxy `/socket.io/*` to the api |
| Duplicate handlers | listener registered in render without cleanup | `useRealtimeEvent` with `off` in cleanup |
