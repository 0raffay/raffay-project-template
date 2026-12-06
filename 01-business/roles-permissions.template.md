---
doc: roles-permissions
kind: input            # you (or the AI from business-specs §6) fill this in per project
copy-to: docs/product/roles-permissions.md
read-when: designing auth, adding an endpoint or page, or changing who can do what
---

<!--
HOW TO FILL THIS IN
- Start from business-specs §6 (Users and roles) and §7 (pillars/features).
- Fill §2 (roles), then §4 (the matrix) one feature at a time. Every feature slug gets a block.
- Cells in the matrix are SCOPES (§3), not yes/no.
- When unsure, give the LOWER access and add the question to business-specs "Open questions".
- The AI keeps this file and packages/contracts/src/auth/permissions.ts in sync (same commit).

MODEL (decided for every project built from this library)
- Roles → permissions. Code checks PERMISSIONS (`leads:update`), never role names.
- Multi-tenant: users ⇄ memberships(role, status) ⇄ organizations. Role is per organization.
- Each permission has a SCOPE: all / team / assigned / own / none.
- Platform roles (our internal team) are separate from tenant roles, and every access is audited.
-->

# <Product name>: Roles & Permissions

## 1. Principals

Who or what can act in the system.

| Principal | Where it lives | Authenticated by |
|---|---|---|
| **Tenant user** | a `membership` in an organization, with one tenant role (§2.1) | session (JWT + refresh cookie) |
| **Platform user** | a `platform_role` on the user, outside any tenant (§2.2) | session + <2FA required> |
| **Public visitor** | no account (booking pages, forms, links) (§5) | none, or a signed link / token |
| **System** | background jobs, webhooks, schedulers (§6) | internal (jobs) / signature (webhooks) |

## 2. Roles

### 2.1 Tenant roles

| Role | Code | Who they are | Assigned by | Rules |
|---|---|---|---|---|
| Owner | `owner` | <the business owner who created the account> | system at signup / owner transfer | Exactly one per organization. Can't be removed or leave without transferring ownership. |
| Admin | `admin` | <manager trusted with settings> | owner | <…> |
| Staff | `staff` | <employee doing daily work> | owner, admin | <…> |
| <Role> | `<code>` | <…> | <…> | <…> |

**Membership states:** `invited` → `active` → `suspended` (→ `removed`). Only `active` memberships
grant permissions. Invites expire after <7 days>.

### 2.2 Platform roles (internal team)

| Role | Code | Can | Can't |
|---|---|---|---|
| Platform admin | `platform_admin` | <manage all orgs, plans, feature flags, impersonate> | <see stored secrets / payment card data> |
| Support | `platform_support` | <read-only "view as" any org, resend invites, reset onboarding> | <change data, billing, delete anything> |

**"View as / impersonate" rules**
- Starts from the platform admin panel with a **reason** (required), and lasts at most <60 minutes>.
- Read-only by default. Write access requires `platform_admin` plus an explicit toggle.
- A visible banner is shown the whole time. Every request is audit-logged with the platform user's ID.
- <Optional: the organization owner is notified / must approve.>

## 3. Scopes

Every matrix cell is one of these:

| Scope | Meaning | Typical use |
|---|---|---|
| `all` | every record in the organization | owner, admin |
| `team` | records belonging to the user's team / branch / location | managers of multi-location businesses |
| `assigned` | records assigned to the user (for example `assigned_to_id = me`) | staff working their own leads/bookings |
| `own` | records the user created (`created_by_id = me`) or that are the user themself | profile, own notes |
| `—` | no access (the endpoint returns 403, and the UI hides the entry point) | |

Rules: a higher scope includes the lower ones (`all` ⊃ `team` ⊃ `assigned`/`own`). The API applies
the scope **inside the query**. Never fetch everything and filter in memory or in the UI.

## 4. Permission matrix

Permission names are `<feature-slug>:<action>`. Standard actions: `read`, `create`, `update`,
`delete`. Add custom verbs only for real business actions: `assign`, `export`, `approve`, `publish`,
`refund`, `manage` (settings of that feature).

### `<feature-slug>`: <Feature name>
| Permission | Owner | Admin | Staff | <Role> | Notes |
|---|---|---|---|---|---|
| `<slug>:read` | all | all | assigned | | |
| `<slug>:create` | all | all | all | | |
| `<slug>:update` | all | all | assigned | | |
| `<slug>:delete` | all | all | — | | soft delete |
| `<slug>:<verb>` | all | — | — | | <why> |

<!-- Repeat one block per feature slug. Always include these platform-level blocks: -->

### `organization`: Organization settings
| Permission | Owner | Admin | Staff | Notes |
|---|---|---|---|---|
| `organization:read` | all | all | all | name, logo, timezone, currency |
| `organization:update` | all | all | — | |
| `organization:delete` | all | — | — | requires re-auth + typed confirmation |
| `organization:transfer` | all | — | — | ownership transfer |

### `members`: Team & invitations
| Permission | Owner | Admin | Staff | Notes |
|---|---|---|---|---|
| `members:read` | all | all | all | |
| `members:invite` | all | all | — | admin can't invite owners |
| `members:update` | all | all | — | admin can't change owner/admin roles |
| `members:remove` | all | all | — | can't remove the owner |

### `billing`: Plan & payments (if the business model has subscriptions)
| Permission | Owner | Admin | Staff | Notes |
|---|---|---|---|---|
| `billing:read` | all | — | — | |
| `billing:manage` | all | — | — | |

## 5. Public access (no login)

| Surface | Route / endpoint | Can do | Protected by |
|---|---|---|---|
| <Booking page> | `/b/$orgSlug` · `POST /api/v1/public/bookings` | <view services, create a booking> | rate limit, captcha <if abuse>, org must be published |
| <Document upload link> | `/u/$token` | <upload files for one booking> | signed token, expires <48h>, single booking |

Rules: public endpoints live under `/api/v1/public/…`, never return other customers' data, and are
rate-limited per IP and per organization.

## 6. System actors

| Actor | Acts as | Allowed | Notes |
|---|---|---|---|
| Background jobs | the organization (no user) | only what the job's feature needs | `actor = system` in audit logs |
| Inbound webhooks (<provider>) | the organization resolved from the payload | <create lead, update message status> | signature verified, idempotent |
| AI agent (if any) | the organization, read + <limited writes> | <reply, book, update lead stage> | never deletes; follows business-specs AI rules |

## 7. Field-level visibility (optional)

When a role may see a record but not all of its fields.

| Feature | Field(s) | Hidden from | Why |
|---|---|---|---|
| <bookings> | <price, payment_status> | <staff> | <owner doesn't want staff to see revenue> |

The API removes these fields from responses for that role (response schemas mark them optional). The UI never
receives them. Hiding in the UI alone isn't enough.

## 8. Sensitive actions

| Action | Extra protection |
|---|---|
| Delete organization | re-enter password + type the organization name |
| Transfer ownership | re-enter password; the new owner must accept |
| Change own email / password | re-enter current password; notify the old email |
| Export all data | owner only; emailed link that expires in 24h; audit-logged |
| <Bulk delete> | confirmation dialog stating the count |

## 9. Audit log

Actions recorded in `audit_logs` (who, acting-as, organization, action, target, before/after summary,
IP, time):
- every write by a platform user (including during impersonation);
- role and membership changes, invites, removals;
- settings, billing and ownership changes;
- deletes and exports;
- <feature-specific: refunds, payment confirmations, …>

Retention: <12 months>. Visible to: <owner (own org), platform admin (all)>.

---

## 10. How this maps to code (for the AI)

<!-- Keep this section as is: it's how the library implements this file. Details: docs/guidelines/auth-security.md -->

- **Source of truth in code:** `packages/contracts/src/auth/permissions.ts`
  - `PERMISSIONS`: every permission string (typed union)
  - `ROLE_PERMISSIONS`: `Record<TenantRole, Partial<Record<Permission, Scope>>>`, exactly this matrix
  - `PLATFORM_ROLE_PERMISSIONS`: the same, for platform roles
- **API:** `@RequirePermission('leads:update')` on every non-public endpoint. The guard resolves the
  membership and scope and puts it on the request. The service reads `@CurrentAccess()` and applies the
  scope in the query. **No endpoint without a permission decorator or `@Public()`** (lint/test enforced).
- **Web:** `useCan('leads:update')` / `<Can permission="…">` hide or disable UI. Route `beforeLoad`
  redirects when the permission is missing. The UI is a convenience. **The API is the authority.**
- **Tests:** each feature's e2e tests include at least one forbidden-role case per write endpoint, and
  one scope case (staff can't read an unassigned record).
- **Sync rule:** changing this file means changing `permissions.ts` (and the reverse) in the same commit,
  plus the feature's `feature-plan.md` §7 Permissions.
