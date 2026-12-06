---
doc: docker
kind: rules
copy-to: docs/guidelines/docker.md
applies-to: apps/*/Dockerfile, docker-compose.yml, deploy/
read-when: changing a Dockerfile, a compose file, the Caddyfile, or adding a service
---

# Docker

Every environment runs the same images. Locally, `docker compose` runs only the **services** (Postgres,
Redis, Mailpit, MinIO); the apps run with `pnpm dev`. In staging and production, everything runs in
containers from images built by CI.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Images | `api` (Node, also used for worker and migrations) and `web` (Caddy serving the built SPA **and** reverse-proxying `/api` + `/socket.io`) |
| Build | multi-stage, `turbo prune <app> --docker` so only the app's workspace slice is copied; `pnpm deploy --prod` for the api runtime |
| Base images | `node:<lts>-slim` (api), `caddy:<2>-alpine` (web). Pin the major, let patches float, rebuild weekly |
| Registry | GitHub Container Registry `ghcr.io/<org>/<project>-{api,web}`, tagged `<version>` and `<git-sha>` (+ `staging` for main) |
| User | non-root (`node` / `caddy`), read-only root filesystem where possible |
| Process | `init: true` in compose (signal handling), one process per container |
| Health | `HEALTHCHECK` in each image; compose `depends_on: condition: service_healthy` |
| Config | env only (`deploy/.env`), no config baked into images except the Caddyfile |

## 2. API image (`apps/api/Dockerfile`)

```dockerfile
# 1. prune the monorepo to what the api needs
FROM node:<lts>-slim AS base
RUN corepack enable
WORKDIR /repo

FROM base AS pruner
COPY . .
RUN pnpm dlx turbo prune @<project>/api --docker

# 2. install deps (cached by lockfile) and build
FROM base AS builder
COPY --from=pruner /repo/out/json/ .
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN pnpm turbo build --filter=@<project>/api
RUN pnpm --filter=@<project>/api deploy --prod /prod/api

# 3. runtime
FROM node:<lts>-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder --chown=node:node /prod/api .
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --retries=5 CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]
```
- `ARG APP_VERSION` → `ENV APP_VERSION` (git SHA) for logs and error tracking.
- The same image runs as `worker` (`PROCESS_ROLE=worker`) and `migrate`
  (`node dist/infrastructure/database/migrate.js`, or `drizzle-kit migrate` for Drizzle).

## 3. Web image (`apps/web/Dockerfile`)

```dockerfile
FROM node:<lts>-slim AS builder
# … same prune/install steps for @<project>/web …
RUN pnpm turbo build --filter=@<project>/web          # VITE_* build args come from CI (public values only)

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /repo/apps/web/dist /srv
```
One web image works in every environment: the SPA calls `/api` on its own origin (`environment-config.md`
§3.2).

## 4. Caddyfile (`deploy/Caddyfile`)

```caddyfile
{$APP_HOST} {
  encode zstd gzip

  handle /api/* {
    reverse_proxy api:3000 { header_up X-Request-Id {http.request.uuid} }
  }
  handle /socket.io/* {
    reverse_proxy api:3000
  }
  handle {
    root * /srv
    @assets path /assets/*
    header @assets Cache-Control "public, max-age=31536000, immutable"
    header /index.html Cache-Control "no-cache"
    try_files {path} /index.html
    file_server
  }

  header {
    Strict-Transport-Security "max-age=31536000; includeSubDomains"
    X-Content-Type-Options "nosniff"
    Referrer-Policy "strict-origin-when-cross-origin"
    Permissions-Policy "camera=(), microphone=(), geolocation=()"
    Content-Security-Policy "default-src 'self'; img-src 'self' data: blob: {$STORAGE_PUBLIC_ORIGIN}; connect-src 'self' {$STORAGE_PUBLIC_ORIGIN} {$SENTRY_ORIGIN}; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'"
    -Server
  }
  log { output stdout format json }
}

# Optional: marketing on the root domain → serve the same build, or redirect
{$ROOT_HOST} {
  redir https://{$APP_HOST}{uri} 308
}
```
- Caddy gets TLS certificates automatically (ports 80/443 open, DNS pointing at the VM).
- The inline theme script in `index.html` needs a CSP hash (`script-src 'self' 'sha256-…'`), generated at
  build time.
- `/api/docs` in production is blocked here unless `SWAGGER_ENABLED=true` (then add `basic_auth`).

## 5. Compose files

### Local services (`docker-compose.yml`, repo root)
```yaml
services:
  postgres:
    image: postgres:<major>-alpine
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: app }
    ports: ["127.0.0.1:5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U app"], interval: 5s, retries: 10 }
  redis:
    image: redis:<major>-alpine
    command: ["redis-server", "--appendonly", "yes"]
    ports: ["127.0.0.1:6379:6379"]
  mailpit:
    image: axllent/mailpit
    ports: ["127.0.0.1:1025:1025", "127.0.0.1:8025:8025"]
  minio:
    profiles: [storage-s3]
    image: minio/minio
    command: server /data --console-address ":9001"
    ports: ["127.0.0.1:9000:9000", "127.0.0.1:9001:9001"]
  minio-init:                                   # creates the bucket + CORS, then exits
    profiles: [storage-s3]
    image: minio/mc
    depends_on: [minio]
volumes: { pgdata: {} }
```

### Production (`deploy/docker-compose.prod.yml`)
```yaml
x-api: &api
  image: ghcr.io/<org>/<project>-api:${IMAGE_TAG}
  env_file: .env
  init: true
  restart: unless-stopped
  depends_on:
    postgres: { condition: service_healthy }
    redis: { condition: service_started }
  logging: { driver: json-file, options: { max-size: "20m", max-file: "5" } }

services:
  web:
    image: ghcr.io/<org>/<project>-web:${IMAGE_TAG}
    ports: ["80:80", "443:443", "443:443/udp"]
    env_file: .env
    volumes: [caddy_data:/data, caddy_config:/config]
    depends_on: [api]
    restart: unless-stopped
  api:     { <<: *api, environment: { PROCESS_ROLE: api } }
  worker:  { <<: *api, environment: { PROCESS_ROLE: worker } }       # optional; omit to run jobs in api
  migrate: { <<: *api, restart: "no", profiles: [tools], command: ["node", "dist/infrastructure/database/migrate.js"] }
  postgres:
    image: postgres:<major>-alpine
    env_file: .env
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER}"], interval: 5s, retries: 10 }
    restart: unless-stopped
  redis:
    image: redis:<major>-alpine
    command: ["redis-server", "--appendonly", "yes", "--maxmemory-policy", "noeviction"]
    volumes: [redisdata:/data]
    restart: unless-stopped
  backup:                                      # nightly pg_dump → offsite (vm-deployment.md §5)
    image: ghcr.io/<org>/<project>-backup:${IMAGE_TAG}
    env_file: .env
    restart: unless-stopped
volumes: { pgdata: {}, redisdata: {}, caddy_data: {}, caddy_config: {} }
```
- Only `web` publishes ports. Postgres and Redis are reachable only on the compose network.
- Redis uses `noeviction` (BullMQ must never lose keys) and AOF persistence.
- A managed Postgres (when the specs or scale call for it) replaces the `postgres` service with
  `DATABASE_URL`; nothing else changes.

## 6. Rules

- `.dockerignore` excludes `node_modules`, `dist`, `.turbo`, `.git`, `**/.env*` (except `.env.example`),
  `storage/`, `coverage/`, `playwright-report/`.
- No secrets in build args, layers or images. `VITE_*` build args are public by definition.
- Images build in CI from a clean checkout; never `docker build` on the server.
- Both Dockerfiles build in CI on every PR (catch breakage early), but images are pushed only from `main`
  and tags.

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Huge api image | whole monorepo copied / dev deps kept | `turbo prune` + `pnpm deploy --prod` |
| Every build reinstalls everything | source copied before the lockfile | copy `out/json` + lockfile first, install, then copy source |
| Refresh-cookie or IP issues behind Caddy | Nest doesn't trust the proxy | `app.set('trust proxy', 1)` |
| SPA routes 404 on reload | no fallback | `try_files {path} /index.html` |
| Users get old JS after a deploy | `index.html` cached | `Cache-Control: no-cache` on `index.html`, immutable on hashed assets |
| Container ignores SIGTERM | node as PID 1 without init | `init: true` |
