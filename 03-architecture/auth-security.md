---
doc: auth-security
kind: rules
copy-to: docs/guidelines/auth-security.md
applies-to: apps/api (auth, guards, tenancy), apps/web (session handling), contracts (permissions)
read-when: building auth, adding any endpoint, touching tenant data, or handling secrets/tokens
---

# Auth & Security

How every project authenticates people, authorizes actions, isolates tenants and protects data.
Who-can-do-what for a specific product lives in `docs/product/roles-permissions.md`. This file is the
*mechanism*.

---

## 1. Decisions

| Topic | Decision |
|---|---|
| Sign-in methods | **Email + password**, **Google**, **phone OTP (SMS/WhatsApp)**, **magic link**. All four are built. Each can be switched off with `AUTH_METHODS` (comma list). |
| Email verification | **Hard.** An email-based account can't sign in until the email is verified. (A phone OTP verifies the phone. Google counts as verified only when Google says `email_verified`.) |
| 2FA (TOTP) | **Required for platform roles**, optional for tenant users. 10 recovery codes. |
| Access token | JWT, **15 min**, returned in the response body, kept **in memory** on the web (never localStorage). |
| Refresh token | Opaque, **30 days sliding**, `httpOnly` + `Secure` + `SameSite=Lax` cookie scoped to `/api/v1/auth`. **Rotated on every use**, stored **hashed**, and **reuse revokes the whole session family**. |
| Passwords | `argon2id`. Minimum 10 characters, max 128. Checked against common/breached passwords (HIBP range API, fail-open). |
| Authorization | Roles → permissions with scopes (`contracts/src/auth/permissions.ts`). `@RequirePermission()` or `@Public()` on **every** endpoint. |
| Tenancy | users ⇄ memberships ⇄ organizations. The active organization is sent per request in the **`X-Org-Id`** header and checked against an active membership. |
| Platform access | Platform roles live outside tenants. "View as" uses a separate, audited, time-limited, read-only-by-default token. |

---

## 2. Data model (owned by the `auth`, `users`, `organizations`, `members` features)

| Table | Key columns | Notes |
|---|---|---|
| `users` | `email` (unique, nullable), `email_verified_at`, `phone` (E.164, unique, nullable), `phone_verified_at`, `password_hash` (nullable), `name`, `avatar_url`, `locale`, `platform_role` (nullable), `totp_secret_enc` (nullable), `totp_enabled_at`, `disabled_at` | at least one of email / phone |
| `oauth_accounts` | `user_id`, `provider` (`google`), `provider_user_id` (unique per provider), `email` | |
| `sessions` | `user_id`, `family_id`, `refresh_token_hash`, `user_agent`, `ip`, `last_used_at`, `expires_at`, `revoked_at`, `revoked_reason` | one row per device |
| `auth_tokens` | `user_id` (nullable), `type` (`email_verify`, `password_reset`, `magic_link`, `email_change`, `invite`, `mfa_challenge`), `token_hash`, `target` (email/phone), `expires_at`, `used_at`, `attempts` | single-use, hashed (SHA-256) |
| `otp_codes` | `phone`, `code_hash`, `expires_at`, `attempts`, `used_at` | 6 digits |
| `recovery_codes` | `user_id`, `code_hash`, `used_at` | 10 per user |
| `organizations` | `name`, `slug` (unique), `timezone`, `currency`, `locale`, `owner_id` | |
| `memberships` | `user_id`, `organization_id` (unique pair), `role`, `status` (`invited`, `active`, `suspended`, `removed`), `invited_by_id`, `team_id` (nullable) | |
| `audit_logs` | `actor_user_id`, `actor_type` (`user`, `platform`, `system`), `impersonated_by_id`, `organization_id`, `action`, `target_type`, `target_id`, `summary` (jsonb), `ip`, `created_at` | append-only |

Single-tenant products skip `organizations`, `memberships` and `X-Org-Id`, and put `role` on `users`.
Everything else stays the same.

---

## 3. Flows

### 3.1 Email + password
- **Sign up:** `POST /auth/signup` → create user (unverified) → send verification email (link token,
  24h). No session is issued.
- **Verify:** `POST /auth/verify-email { token }` → mark verified → issue session → web goes to
  onboarding (create organization).
- **Sign in:** `POST /auth/login` → if unverified, `403 EMAIL_NOT_VERIFIED` (+ "Resend" action). If 2FA
  is on, return `{ mfaRequired, mfaToken }`. Otherwise issue a session.
- **Forgot / reset:** `POST /auth/password/forgot` (always 200, never reveals whether the email exists) →
  link token (30 min) → `POST /auth/password/reset` → set hash, **revoke all sessions**, email "your
  password changed".

### 3.2 Google
- `GET /auth/google` → Google OAuth with `state` + PKCE → `GET /auth/google/callback`.
- Found by `oauth_accounts` → sign in. Not found, but a **verified** user with the same email exists →
  link and sign in. The same email exists but is **unverified** → refuse ("sign in with your password
  first, then connect Google"). No match → create the user (verified when Google says so).
- The callback sets the refresh cookie and redirects to `WEB_URL/auth/callback`. The web then calls
  `/auth/refresh` to get an access token. **Tokens never go in URLs.**

### 3.3 Phone OTP (SMS / WhatsApp)
- `POST /auth/otp/request { phone, channel }` → 6-digit code, valid 5 min. Resend cooldown 60s. Max 5 sends
  per phone per hour, plus a per-IP limit.
- `POST /auth/otp/verify { phone, code }` → max 5 attempts per code → sign in or create a user (phone verified).
- Sent through `providers/sms` (an interface with WhatsApp/SMS drivers plus a **dev driver that writes the code
  to the log in development only**).

### 3.4 Magic link
- `POST /auth/magic-link { email }` (always 200) → link token, 15 min, single use.
- `POST /auth/magic-link/verify { token }` → sign in (and verifies the email). Creates the user only if
  `AUTH_MAGIC_LINK_SIGNUP=true`.

### 3.5 Two-factor (TOTP)
- Setup: `POST /auth/2fa/setup` → secret + otpauth URI (QR) → `POST /auth/2fa/enable { code }` →
  returns 10 recovery codes **once**.
- Login step-up: `mfaToken` (5 min, single use) + `POST /auth/2fa/verify { mfaToken, code | recoveryCode }`.
- Platform users without 2FA are forced into setup before any platform endpoint works.
- The secret is encrypted at rest (`APP_ENCRYPTION_KEY`, AES-256-GCM).

### 3.6 Invitations
- `POST /members/invite { email|phone, role }` (needs `members:invite`) → membership `invited` + invite
  token (7 days) → email/WhatsApp link → the invitee signs in or signs up with **any** method → accepts →
  membership `active`.

### 3.7 Sessions
- `POST /auth/refresh` (cookie) → rotate → new access token + cookie.
- `POST /auth/logout` revokes this session. `POST /auth/logout-all` revokes all. `GET /auth/sessions`
  lists devices. `DELETE /auth/sessions/:id` revokes one.
- Password change, password reset, 2FA change and email change revoke all other sessions.
- **Refresh token reuse** (an already-rotated token arrives): revoke the family and audit-log a
  `session.reuse_detected` event.

---

## 4. Tokens

**Access JWT claims:** `sub` (user id), `sid` (session id), `pr` (platform role, if any), `imp`
(impersonation: platform user id + read-only flag, if any), `iat`, `exp`. **No organization or role in the
token.** These are resolved per request, so role changes apply immediately.

Signed with `JWT_ACCESS_SECRET` (HS256, at least 32 random bytes). Rotate the secret by supporting
`JWT_ACCESS_SECRET_PREVIOUS` during the change.

---

## 5. Request pipeline (API)

```
request
 → helmet / CORS / throttler
 → JwtAuthGuard           (global; skipped by @Public)       → req.user
 → OrgContextGuard        (global; reads X-Org-Id; skipped when the route is @Public or @NoOrg)
                          → active membership required        → req.access = { orgId, role, membershipId }
 → PermissionGuard        (global; reads @RequirePermission)  → req.access.scope
 → ImpersonationGuard     (blocks non-GET when imp.readOnly)
 → ZodValidationPipe
 → controller → service (applies scope in the query)
```

- **Missing decorator = failure.** A test in `test/security.e2e-spec.ts` walks every route and fails if
  one has neither `@RequirePermission` nor `@Public`/`@NoOrg`.
- `@NoOrg()` is for user-level routes that aren't inside an organization (profile, list my
  organizations, accept an invite).
- `@CurrentUser()`, `@CurrentAccess()` decorators expose the user and the access context.
- Platform endpoints live under `/api/v1/platform/*` and use `@RequirePlatformPermission()`.

---

## 6. Tenant isolation

- Tenant-owned entities extend `TenantEntity` (`organization_id` NOT NULL + index, FK cascade).
- **Never trust an `organizationId` from the body, query or params.** It always comes from `req.access.orgId`.
- Services query through helpers that require the access context, for example
  `this.leads.scoped(access).find(...)`, which adds `organization_id = :orgId` plus the scope filter
  (`assigned_to_id = :userId` …).
- Lookups by id use the scoped helper too. A record from another org returns **404**, not 403
  (don't confirm that it exists).
- Jobs carry `organizationId` in their payload and re-load data scoped to it.
- **Every feature's e2e tests include a cross-tenant case:** org B's token can't read or modify org A's record.

---

## 7. Rate limits (`@nestjs/throttler` with Redis storage)

| Target | Limit | Key |
|---|---|---|
| Global authenticated API | 300 / min | user |
| Global anonymous API | 60 / min | IP |
| `POST /auth/login`, `/auth/2fa/verify` | 5 / min, 20 / hour | IP + identifier |
| `POST /auth/otp/request` | 1 / 60s, 5 / hour | phone; 20 / hour per IP |
| `POST /auth/otp/verify` | 5 attempts per code | code |
| Forgot password / magic link / resend verification | 3 / 15 min | email + IP |
| Public endpoints (`/public/*`) | 30 / min | IP + organization |

Exceeding a limit returns `429` with `Retry-After`. Repeated login failures add an exponential delay
per account. Accounts are never fully locked: that would let anyone lock out a victim.

---

## 8. Transport, headers, cookies

- Production is behind Caddy (TLS). Set `trust proxy` so IPs and secure cookies work.
- **Same-site deployment:** web at `https://app.<domain>`, API at `https://app.<domain>/api` (Caddy
  routes `/api/*`). This keeps the refresh cookie first-party with `SameSite=Lax`.
- CORS allows only `WEB_URL`, with credentials. `helmet()` defaults, plus a CSP on the web's static server.
- The refresh endpoint also requires the header `X-Requested-With: fetch` and a matching `Origin` (CSRF defense).
- Cookies: `httpOnly; Secure; SameSite=Lax; Path=/api/v1/auth; Max-Age=30d`. Name: `<project>_rt`.

---

## 9. Secrets & sensitive data

- Secrets come **only from env** (validated in `env.ts`). Never commit them, log them or send them to the client.
- Third-party tokens we store (OAuth tokens for Meta/Google integrations, API keys tenants give us) are
  **encrypted** with `APP_ENCRYPTION_KEY` (AES-256-GCM, key versioning column).
- **Logging redaction** (pino `redact`): `authorization`, `cookie`, `set-cookie`, `password`, `*.password`,
  `token`, `*.token`, `code`, `otp`, `totpSecret`, `card*`, plus PII fields listed per feature.
- Responses never include `password_hash`, token hashes, secrets or other tenants' data. Response schemas
  in contracts are the allow-list.
- SQL: ORM parameters only. Never build SQL by string concatenation.
- Uploads: allow-list of MIME types + magic-byte check, size limits per type, random storage keys,
  served through signed URLs (`06-libraries/file-storage.md`).
- Demo and seed data is always fictional.

---

## 10. Webhooks (inbound)

- `POST /api/v1/webhooks/<provider>`, `@Public()`, raw body preserved for signature checks.
- Verify the provider signature **before** parsing. Reject old timestamps (more than 5 min).
- Idempotency: store `(provider, event_id)` in `webhook_events`. Ignore duplicates.
- Respond 2xx fast and do the work in a BullMQ job.

---

## 11. Web (apps/web)

- `providers/auth-provider.tsx`: holds the access token **in memory**, the current user and the active
  organization. On app start it calls `/auth/refresh`. A 401 there means signed out.
- `lib/api/client.ts` interceptors: attach `Authorization` + `X-Org-Id`. On `401`, run a **single-flight**
  refresh and replay queued requests. If the refresh fails, clear state and redirect to `/login`.
- Multi-tab: `BroadcastChannel('auth')` shares logout and org switches across tabs.
- The active org id is stored in `localStorage` (not secret) and validated against `/me/organizations`.
- Route guards: `_auth` redirects signed-in users to the app. `_app` requires a session and an org (else
  onboarding). Per-route permission checks in `beforeLoad`.
- `useCan(permission)` and `<Can permission="…">` hide or disable UI. Never rely on them for security.
- Impersonation shows a fixed, non-dismissible banner with "Stop viewing as".

---

## 12. Env vars (auth & security)

| Variable | Purpose |
|---|---|
| `AUTH_METHODS` | `password,google,otp,magic_link` |
| `JWT_ACCESS_SECRET`, `JWT_ACCESS_SECRET_PREVIOUS` | access token signing |
| `ACCESS_TOKEN_TTL` (`15m`), `REFRESH_TOKEN_TTL` (`30d`) | lifetimes |
| `APP_ENCRYPTION_KEY` | 32-byte base64 key for encrypting secrets at rest |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Google sign-in |
| `SMS_DRIVER` (`dev`, `whatsapp`, `twilio`, …) + provider keys | phone OTP |
| `AUTH_MAGIC_LINK_SIGNUP` | allow sign-up through a magic link |
| `WEB_URL` | CORS origin + redirect target |
| `COOKIE_DOMAIN` | refresh cookie domain (production) |

---

## 13. Security checklist (every feature, before "done")

- [ ] Every endpoint has `@RequirePermission` / `@Public` / `@NoOrg`.
- [ ] Every tenant query goes through the scoped helper. No `organizationId` from input.
- [ ] e2e: forbidden role, scope (unassigned record), cross-tenant, unauthenticated.
- [ ] Response schemas expose only allowed fields (including the field-level rules in roles-permissions §7).
- [ ] Sensitive actions follow roles-permissions §8 and are audit-logged (§9 there).
- [ ] No secrets or PII in logs. New sensitive fields added to the redact list.
- [ ] Public endpoints are rate-limited and leak nothing across organizations.
