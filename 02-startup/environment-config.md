---
doc: environment-config
kind: rules
copy-to: docs/guidelines/environment-config.md
applies-to: apps/api, apps/web, deploy
read-when: adding or reading a config value, setting up an environment, deploying
---

# Environment & Config

Configuration comes from **environment variables**, validated with **Zod at startup**. A missing or
malformed variable crashes the app immediately with a clear message, never later at runtime.
**One file per app reads the environment. Everything else gets typed config.**

---

## 1. Rules

1. **Only `apps/api/src/env.ts` reads `process.env`.** Only `apps/web/src/env.ts` reads `import.meta.env`.
   Lint-enforced.
2. **Every variable is in the schema and in `.env.example`**, with a comment and a safe local default (or an
   empty value for secrets).
3. **Local dev works after `cp .env.example .env`** with no edits: local services from `docker compose`,
   fake/dev drivers for every provider (`MAIL` → Mailpit, `STORAGE_DRIVER=local`, `SMS_DRIVER=dev`, payments
   in test mode or `fake`).
4. **Secrets never live in git, logs, the web bundle or Docker images.** They're injected at runtime.
5. **`VITE_*` variables are public.** They end up in the browser bundle. Never put a secret in one.
6. Values are typed at the boundary: numbers coerced, booleans parsed (`'true'`/`'false'` only), lists split,
   URLs validated, durations as strings (`15m`) parsed once.
7. No `if (NODE_ENV === 'production')` scattered in code. Behavior differences are **explicit variables**
   (`SWAGGER_ENABLED`, `LOG_PRETTY`, `COOKIE_SECURE`), each with a per-environment default in the schema.

---

## 2. API

### 2.1 `src/env.ts`
```ts
import { z } from 'zod';

const bool = z.enum(['true', 'false']).transform((v) => v === 'true');
const list = z.string().transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean));

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_ENV: z.enum(['local', 'test', 'staging', 'production']).default('local'),
  PORT: z.coerce.number().int().default(3000),
  API_URL: z.string().url(),
  WEB_URL: z.string().url(),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),

  JWT_ACCESS_SECRET: z.string().min(32),
  APP_ENCRYPTION_KEY: z.string().length(44),          // 32 bytes, base64
  AUTH_METHODS: list.default('password,google,otp,magic_link'),

  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  S3_ENDPOINT: z.string().url().optional(),
  // …
  SWAGGER_ENABLED: bool.default('true'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
}).superRefine((env, ctx) => {
  if (env.STORAGE_DRIVER === 's3' && !env.S3_BUCKET) {
    ctx.addIssue({ code: 'custom', path: ['S3_BUCKET'], message: 'required when STORAGE_DRIVER=s3' });
  }
});

export type Env = z.infer<typeof envSchema>;
export const env: Env = parseEnv();            // prints every problem as a list, then process.exit(1)
```
- **Conditional requirements** (a driver needs its keys) go in `superRefine`, so a misconfigured provider
  fails at boot.
- In production, also refuse obviously unsafe values (default/dev secrets, `COOKIE_SECURE=false`,
  `localhost` URLs).

### 2.2 Config namespaces (`src/config/*.config.ts`)
Group `env` into typed objects per area with `registerAs`, and inject them:

```ts
export const storageConfig = registerAs('storage', () => ({
  driver: env.STORAGE_DRIVER,
  localPath: env.STORAGE_LOCAL_PATH,
  s3: { endpoint: env.S3_ENDPOINT, bucket: env.S3_BUCKET, region: env.S3_REGION, … },
}));

constructor(@Inject(storageConfig.KEY) private readonly config: ConfigType<typeof storageConfig>) {}
```
Features and providers inject the namespace they need, never the whole `env`.

---

## 3. Web

### 3.1 `src/env.ts`
```ts
const envSchema = z.object({
  VITE_API_URL: z.string().default('/api'),
  VITE_WS_URL: z.string().default(''),           // '' = same origin
  VITE_APP_NAME: z.string(),
  VITE_SENTRY_DSN: z.string().optional(),
  VITE_GOOGLE_AUTH_ENABLED: z.enum(['true', 'false']).default('true').transform((v) => v === 'true'),
});
export const env = envSchema.parse(import.meta.env);
```

### 3.2 Build-time vs runtime
Vite inlines `VITE_*` values **at build time**. To keep **one web image for every environment**:
- The web calls the API on the **same origin** (`/api`, proxied by Caddy in production and by the Vite dev
  server locally). So `VITE_API_URL` stays `/api` everywhere, and no URL is baked in.
- Values that truly differ per environment and must not need a rebuild (rare: Sentry DSN, an analytics key)
  are served from `/config.json` by Caddy, written from env at container start, and loaded before the app
  renders. Only add this when needed.

---

## 4. Variable catalog

Each guide owns its variables. This is the index; `.env.example` is the full list with comments.

| Area | Variables | Owner doc |
|---|---|---|
| App | `NODE_ENV`, `APP_ENV`, `PORT`, `API_URL`, `WEB_URL`, `APP_VERSION`, `SWAGGER_ENABLED`, `CORS_ORIGINS`, `PROCESS_ROLE` (`all`/`api`/`worker`) | this doc, `backend-structure.md` |
| Database | `DATABASE_URL` (or `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`/`DB_NAME`), `DB_SSL`, `DB_POOL_MAX`, `DB_LOG_QUERIES`, `SEED_USER_PASSWORD` (local seed only) | ORM guide |
| Redis / queues | `REDIS_URL`, `QUEUE_PREFIX` | `06-libraries/bullmq.md` |
| Auth | `AUTH_METHODS`, `JWT_ACCESS_SECRET(_PREVIOUS)`, `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL`, `APP_ENCRYPTION_KEY`, `GOOGLE_*`, `SMS_DRIVER` + keys, `COOKIE_DOMAIN`, `COOKIE_SECURE` | `auth-security.md` §12 |
| Mail | `MAIL_DRIVER` (`smtp`), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | `06-libraries/email.md` |
| Storage | `STORAGE_DRIVER`, `STORAGE_LOCAL_PATH`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_FORCE_PATH_STYLE` | `06-libraries/file-storage.md` |
| Logging / errors | `LOG_LEVEL`, `LOG_PRETTY`, `SENTRY_*` | `error-handling-logging.md` §7 |
| Providers | `<PROVIDER>_DRIVER` (`fake` or real) + `<PROVIDER>_*` keys, e.g. `WHATSAPP_*`, `PAYMENTS_*`, `AI_*` | the provider's section in the feature plan |
| Web | `VITE_API_URL`, `VITE_WS_URL`, `VITE_APP_NAME`, `VITE_SENTRY_DSN`, `VITE_*_ENABLED` | §3 |
| Deploy (VM `.env` only) | `IMAGE_TAG`, `APP_HOST`, `ROOT_HOST`, `POSTGRES_USER`/`POSTGRES_PASSWORD`/`POSTGRES_DB`, `STORAGE_PUBLIC_ORIGIN`, `SENTRY_ORIGIN`, `BACKUP_*` | `docker.md`, `vm-deployment.md` |

**Naming:** `SCREAMING_SNAKE_CASE`, prefixed by area (`S3_`, `SMTP_`, `WHATSAPP_`). Durations end in `_TTL`
or `_MS`. Booleans are `_ENABLED` or plain adjectives (`COOKIE_SECURE`).

**Feature flags:** simple on/off switches are `FEATURE_<NAME>_ENABLED` env vars (API) mirrored by
`VITE_FEATURE_<NAME>_ENABLED` (web) when the UI needs them. Per-tenant flags belong in the database
(plan/settings), not in env.

---

## 5. `.env.example` format

```bash
# ─── Database ────────────────────────────────────────────
# Postgres from docker-compose.yml
DATABASE_URL=postgres://app:app@localhost:5432/app

# ─── Storage ─────────────────────────────────────────────
# local = ./storage on disk (no S3 needed) | s3 = AWS S3 or MinIO
STORAGE_DRIVER=local
STORAGE_LOCAL_PATH=./storage
# Required when STORAGE_DRIVER=s3 (MinIO: http://localhost:9000, S3_FORCE_PATH_STYLE=true)
S3_ENDPOINT=
S3_BUCKET=

# ─── Auth ────────────────────────────────────────────────
# Generate: openssl rand -base64 48
JWT_ACCESS_SECRET=dev-only-change-me-dev-only-change-me-0000
```
Grouped by area, a comment per variable (what it is, allowed values, how to generate it), and
**dev-only placeholder secrets** that production validation rejects.

---

## 6. Environments

| `APP_ENV` | Where | Config source | Notes |
|---|---|---|---|
| `local` | developer machine | `apps/*/.env` (from `.env.example`) | fake/dev drivers, Mailpit, local storage, Swagger on |
| `test` | Vitest / CI | `apps/api/.env.test` (committed, no real secrets) + Testcontainers URLs set by the test setup | fakes only |
| `staging` | staging VM | `deploy/.env` on the VM | real providers in **sandbox/test mode**, seeded fictional data |
| `production` | production VM | `deploy/.env` on the VM | Swagger off, `COOKIE_SECURE=true`, JSON logs |

### Production secrets
- Live in `/opt/<project>/.env` on the VM (the `deploy/.env` of the layout): owned by the deploy user, `chmod 600`, **never committed**. The committed
  `deploy/.env.production.example` lists every variable without values.
- CI only holds what it needs to deploy (SSH key, registry token) as GitHub Actions secrets. App secrets
  aren't copied through CI.
- **Rotation:** JWT secrets rotate with `*_PREVIOUS` (both accepted for one access-token lifetime). Provider
  keys rotate in the provider dashboard, then in `deploy/.env`, then the containers restart.
- Back up `deploy/.env` in the team password manager. Losing `APP_ENCRYPTION_KEY` means losing every
  encrypted field.

---

## 7. Adding a variable (checklist)

- [ ] Added to the app's `env.ts` schema (with type, default or `superRefine` requirement).
- [ ] Added to `.env.example` with a comment, and to `deploy/.env.production.example`.
- [ ] Read through a config namespace (api) or `env` (web). No direct `process.env` / `import.meta.env`.
- [ ] Listed in the feature's `feature-plan.md` §7 Env vars table.
- [ ] If secret: not `VITE_*`, added to the log redact list if it could appear in a payload.
- [ ] Production values set on the VM **before** deploying code that requires them.
