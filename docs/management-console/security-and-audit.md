# Management Console — security, authorization and audit

Backend behaviour below was verified against `FactoryFlow360/backend` code at commit `1ec20d4` (tag
`v3.15.0-platform-staff-console`) and its test suites, run locally on 2026-10-30. The Platform Staff API,
schema, service and dependency files are unchanged through `ed221e4` (`git diff 1ec20d4 ed221e4` on those
files is empty; only the database-role startup guard changed). Frontend behaviour is as of M1 (2026-12-04).
File references are relative to `FactoryFlow360/backend/` unless they start with `apps/`.

This document describes controls, not an audit. No comprehensive security review or penetration test of the
Console has been performed.

## Credentials and secrets

| Credential | Used by | May appear in browser? |
|---|---|---|
| Platform Staff email + password | Console login form | Typed by the user only. Never stored. |
| Platform Staff access token (JWT, `PLATFORM_STAFF_JWT_SECRET_KEY`) | Console → `/platform-admin/*` | Yes, in `sessionStorage` only |
| `PLATFORM_ADMIN_API_KEY` (`X-Platform-Admin-Key`) | Operator tooling: org reset/delete | **Never** |
| `ORGANIZATION_PROVISIONING_API_KEY` (`X-Organization-Provisioning-Key`) | Operator tooling: `POST /organization-provisioning` | **Never** |
| Customer JWT (`JWT_SECRET_KEY`) | ERP and Workforce apps | Never in the Console |
| Generated owner and staff passwords | Shown once in the success response | Displayed once. Held in memory only: in the page's state and, while that page is open, its create mutation (`gcTime: 0`, so TanStack Query drops it when the page closes). Never written to browser storage, notifications, logs or the URL. Until "I have recorded this password securely" is ticked, every in-app navigation (links, menus, breadcrumbs, browser Back/Forward) and Sign out asks before discarding it, and closing or reloading the tab asks for confirmation (`apps/admin/src/components/OneTimeCredential.tsx`, `discardGuard.tsx`). A failed copy shows an error notification that does not contain the password, and selects the password for manual copying. A session ended by the backend (401) cannot be held. |

Any `VITE_*` variable is compiled into public JavaScript. So no secret may ever be read through
`import.meta.env`. If a future Console feature needs an API-key-protected capability, the backend must
expose a Platform Staff–authenticated equivalent instead. This is how org creation was done
(`api/platform_staff_organizations.py` reuses the provisioning service behind `require_platform_staff`).
See [ADR-0004](../decisions/0004-no-provisioning-secrets-in-browser.md).

## Hosting security

Defined, tested locally, and **served** at `https://admin.nityagati.com` since Batch 2 (night of 8–9 December 2026;
headers checked with public requests; on 2026-12-09 a browser check showed no visible CSP or console errors for the
static frontend). G3 was applied on 2026-12-09, and the production smoke test the same day verified sign-in,
read-only API use and sign-out from the browser with no visible CSP or CORS errors; Console writes were not tested
(D8) (details and evidence in [deployment.md](deployment.md#4-security-headers) and
[§8](deployment.md#8-production-smoke-test)):

- `apps/admin/public/_headers` sets a strict Content-Security-Policy (`default-src 'none'`, scripts only from
  the Console's own origin, network only to `https://api.nityagati.com`, `form-action 'none'`,
  `frame-ancestors 'none'`), plus `X-Frame-Options`, `Referrer-Policy: no-referrer`, `Permissions-Policy`,
  COOP/CORP, host-only HSTS and `X-Robots-Tag: noindex`. `style-src` allows `'unsafe-inline'` because Mantine
  injects styles at runtime; scripts never get it.
- `connect-src` must name the API that `VITE_API_BASE_URL` points to, or every request is blocked.
- Zod runs `jitless` so the CSP's ban on `eval` produces no violation reports.
- Cloudflare Access is **deferred, not rejected** (D10, decided 2026-12-04, superseding the earlier "Access
  required" decision). The initial deployment relies on Platform Staff authentication, backend authorization,
  login rate limiting and production CORS restricted to `https://admin.nityagati.com`, plus a confirmed strong
  staff password (go-live requirements G1–G3: G1 satisfied by owner confirmation 2026-12-07; G2 **applied** to
  production nginx and verified 2026-12-08; G3 **applied** to production and verified 2026-12-09). Backend authorization is mandatory
  regardless of hostname. When Access is added it is an additional layer only. See
  [deployment.md §5](deployment.md#5-access-control).

## Session model

- Login: `POST /platform-admin/auth/login`. It returns `access_token` and a staff summary. There is no refresh token.
- Lifetime: `PLATFORM_STAFF_TOKEN_EXPIRE_MINUTES`, default **60** (`app/dependencies/platform_staff.py:84`).
- Storage: `sessionStorage["nityagati_admin_platform_staff_token"]`, so the session ends when the tab closes.
- On load: the token is validated with `GET /platform-admin/auth/me` before the UI is rendered. **Only a 401
  removes the stored token.** A network failure, timeout or 5xx (for example 503, staff secret not configured)
  keeps the token and shows "Unable to check your session" with **Try again** and **Sign out**
  (`apps/admin/src/auth/AuthContext.tsx`, `RequireAuth.tsx`).
- During use, a 401 on any token-bearing request signs the user out ("Your session has ended"). The handler
  only acts if the rejected token is still the current one, so a late 401 from an old token cannot sign out a
  newer session, and several simultaneous 401s end the session once (regression tests in
  `src/test/auth.test.tsx`, "session races"). After signing in again, the user returns to the page they were on. Only same-app paths are
  accepted as the return target.
- Signing out, or any session end, clears TanStack Query's cache, so one person's data is never shown to the
  next person on the same tab.
- The Account page shows the token's expiry time. It reads the JWT `exp` claim for display only; the signature
  is not checked in the browser, and authorization is always the backend's.
- Live re-check: every request reloads the `PlatformStaff` row and rejects it if it is missing or inactive
  (`app/dependencies/platform_staff.py:181`). A staff member who is deactivated loses access on their next request.
- Self-protection: staff cannot deactivate their own account (`app/services/platform_staff_management_service.py`).
- Separation: customer and staff tokens are signed with different secrets and are mutually rejected
  (`tests/platform_staff_auth/test_authorization.py`). If the staff secret is not configured, staff routes return 503.

Known limitations: there is no idle timeout separate from expiry, no server-side revocation beyond `is_active`,
and no MFA. The backend has **no login rate limiting** (status finding 12). Per-IP limiting at nginx is go-live
requirement G2: prepared and rehearsed locally, then **applied** to production and verified on 2026-12-08
([deployment.md §5](deployment.md#5-access-control)). It limits attempts per client IP only, not per account:
attempts spread across many addresses are not limited, users who share one address share one allowance, and it
is not complete brute-force protection. Per-account limiting remains deferred; account lockout is out of scope.

## Authorization

- The only staff authorization check is `require_platform_staff`: an authenticated, active staff account.
  There are no staff roles. Every active staff member has full Console capability.
- Platform Staff are cross-organization by design. The organization is identified by the URL path parameter,
  never by a body field.
- `/platform-admin/organizations/{id}` **DELETE**, `/reset-preview`, `/reset-business-data` and
  `/deletion-preview` sit under the same prefix but are protected by `require_platform_admin` (static key),
  not by staff sessions. The Console must not call them.

## Organization status enforcement

**Background:** an earlier review found that `Organization.is_active` was stored but checked nowhere. Customers of a
"deactivated" organization could keep working.

**Finding (2026-10-30): resolved in code and covered by tests. Production behaviour is not verified.**

Enforcement points in current code:

| # | Point | Behaviour | Code |
|---|---|---|---|
| 1 | Customer login `POST /auth/login` | 403 `Organization is deactivated`, checked after the user-active check and before password verification | `app/services/auth_service.py:45-51` |
| 2 | Every authenticated customer request | `get_current_user` reloads the organization through the live Membership and returns 403 if it is missing or inactive | `app/dependencies/auth.py:133-149` |
| 3 | Workforce app requests | Inherited from #2 (`resolve_current_worker` depends on `get_current_user`) | `app/dependencies/workforce.py` |

Why this is complete for token-based access: `get_current_user` is the only place a customer JWT is decoded
(`decode_token` has a single caller, `app/dependencies/auth.py:35`). So no authenticated customer route
can skip check #2. Unauthenticated routes (login, health, bootstrap `POST /organizations`) do not act on an
existing organization's data.

Test evidence (`tests/platform_staff_organizations/test_organization_status.py`, 15 tests, passing):
`test_deactivation_blocks_new_customer_login`, `test_deactivation_rejects_existing_customer_jwt_on_next_request`,
`test_reactivation_restores_customer_access`, `test_status_change_does_not_affect_other_organizations`,
`test_repeated_deactivation_is_idempotent`, `test_deactivation_produces_audit_event`,
`test_activation_produces_audit_event`.

Still to verify or decide:

1. **Production** — deactivate a test organization in production, confirm login and an existing session are
   rejected, then reactivate. This needs explicit authorization because it changes production data.
2. **Mobile UX** — the Android apps sign out only on 401, so a 403 `Organization is deactivated` leaves the
   user signed in with failing screens. Options: return 401 from `get_current_user` for this case, or teach both
   apps to treat this 403 as a forced sign-out with a message. This is an approval-gated contract decision.
3. **Background jobs / scripts** — scripts that act on organizations directly (e.g. seeding, provisioning
   scripts) do not go through `get_current_user`. This is acceptable for operator tooling, but it is not
   status-aware.

## Error handling contract

| Status | Meaning on staff routes | Console behaviour |
|---|---|---|
| 401 | Missing, invalid, or expired token, or inactive staff | Session ends → `/login` with an explanation, then back to the same page (except on the login call itself, where it is a form error) |
| 403 | Not used by `require_platform_staff` today | Inline message |
| 404 | Unknown organization or staff ID | "Not found" state |
| 409 | Duplicate organization name or mobile, duplicate staff email, self-deactivation | Inline backend message |
| 422 | Request validation (FastAPI) | Messages mapped onto the matching form fields ("Please correct the highlighted fields."). On a details page a 422 (malformed ID in the URL) shows "not found". Forms pre-validate with the same rules as the backend, so most 422s never happen. |
| 5xx / 503 | Server error; staff JWT secret not configured | Inline message with **Try again**. Never signs the user out. Reads retry automatically up to twice. |
| no response | Network failure, or timeout (30 s reads, 60 s writes). The deadline covers reading the response body too, so a response whose headers arrive but whose body stalls also times out. An error status whose body stalls keeps its status (a stalled 401 still ends the session) | As 5xx. A failed write says the change "may or may not have been saved" and is **never retried automatically**, so an organization cannot be provisioned twice by a retry. |

## Audit behaviour

There are two channels:

- **Application log** (`log_audit_event`): structured log lines. Not queryable from the Console.
- **Durable table** `platform_audit_events` (migration `0019`), written by `log_platform_audit_event`.
  Read through `GET /platform-admin/audit-events` (filters: `organization_id`, `actor_email`, `event_type`;
  newest first; paginated). It is append-only from the API; there are no update or delete endpoints.

| Event | Log | Durable | Actor |
|---|---|---|---|
| `ORGANIZATION_PROVISIONED` (via Console) | ✅ | ✅ | staff email |
| `ORGANIZATION_PROVISIONED` (via API-key route) | ✅ | ❌ | free-text `operator` |
| `ORGANIZATION_STATUS_CHANGED` | ✅ | ✅ | staff email. Metadata includes name and old/new status |
| `PLATFORM_STAFF_ACCOUNT_CREATED` | ✅ | ✅ | staff email |
| `PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED` | ✅ | ✅ | staff email |
| `PLATFORM_STAFF_LOGIN_SUCCEEDED` / `_FAILED` | ✅ | ❌ | — |
| `ORGANIZATION_RESET_*`, `ORGANIZATION_DELETION_*` (API-key routes) | ✅ | ❌ | — |

Audit events never contain passwords, hashes, tokens or API keys (`test_no_secret_fields_ever_exposed`).
**Durable audit is best-effort, not transactional.** `log_platform_audit_event` runs *after* the business
transaction has committed and writes its row in a separate commit. If that write fails, the error is
logged to `factoryflow360.platform_audit_persistence` and swallowed. The business change stands, and no
durable event is recorded (`app/services/platform_audit_event_service.py`). The application-log event is
still emitted. For v1 the table is a reliable operational trail, not a guaranteed-complete compliance
record. Making it transactional would be a backend design change that needs approval.

Required behaviour for **new** privileged Console mutations: write a durable event in the same service call,
with the actor taken from the staff principal, a `target_type`/`target_id`, and no secrets in metadata.
