# Management Console — v1 requirements

The Nityagati Management Console (`apps/admin`, target host `admin.nityagati.com`) is the internal
application Nityagati Platform Staff use to provision and manage customer organizations. It is not
customer-facing.

Status labels follow [AGENTS.md](../../AGENTS.md#status-vocabulary-use-exactly-these-labels-in-docs).
**"Verified (local)"** means, as of 2026-12-04, both of:

- **automated tests:** Vitest integration tests against an in-memory fake of the backend API;
- **local browser run:** a headless-Chrome walkthrough of the real UI against a local FactoryFlow360 backend
  (`ed221e4`) on a disposable local database.

Evidence is in [status.md](../project/status.md#verification-evidence). **Production verification is limited to
the read-only smoke test of 2026-12-09** ([deployment.md §8](deployment.md#8-production-smoke-test)): at
`https://admin.nityagati.com` (published in Batch 2, night of 8–9 December 2026; production CORS allows it since
G3, 2026-12-09) the project owner signed in and out from a browser, the read-only pages loaded, and one audit event's
displayed time matched the database. Console writes, session expiry, the temporary-failure handling and the tablet and phone layouts are
**not verified in production**. Other visual review was limited to screenshots of that browser run.

## Scope

### In scope for v1

| # | Feature | Status |
|---|---|---|
| 1 | Platform Staff login and secure session | Verified (local) |
| 2 | Organizations list | Verified (local) |
| 3 | Organization creation and provisioning | Verified (local) |
| 4 | Organization details | Verified (local) |
| 5 | Organization users (read-only) | Verified (local) |
| 6 | Organization activation / deactivation | Verified (local); mobile-app UX gap, see F6 |
| 7 | Authorization, error handling, audit | Partial, see F7 |

### Built beyond the original seven items

| Feature | Status |
|---|---|
| Platform Staff accounts: list, create, activate/deactivate (`/staff`) | Verified (local) |
| Audit Logs viewer with filters, details and pagination (`/audit-events`) | Verified (local) |
| Overview dashboard (`/`) | Verified (local) |
| My Account, read-only (`/account`) | Verified (local) |
| Application shell: responsive sidebar, header account menu, breadcrumbs, not-found page | Verified (local) |

### Deferred (not v1)

Subscriptions, payments, billing, invoices, support/ticketing, complex analytics, product entitlement
management, membership editing, user editing, organization editing, organization reset/deletion through the
UI, staff roles/permissions, staff password change (no backend endpoint), and owner password recovery (a
separate workstream).

## Feature specifications

✅ = met, with evidence. ⚠️ = partial. ❌ = not met. ❓ = unknown. "(test)" = automated test; "(browser)" =
local browser run.

### Shell and navigation

- ✅ Responsive AppShell. On desktop and tablet there is a sidebar with Overview, Organizations, Platform Staff
  and Audit Logs, plus My Account at the bottom. Below 768 px it collapses behind a menu button and closes after
  navigating (browser, at 375 px; no horizontal page overflow).
- ✅ The current section is marked in the sidebar with `aria-current="page"` (test).
- ✅ Breadcrumbs on every page link back up the hierarchy (test).
- ✅ The header account menu shows the staff name and email, with My account and Sign out.
- ✅ An unknown URL shows "Page not found" inside the shell. Signed-out visitors are sent to login first (test).
- ✅ The sidebar shows which backend the build talks to, with a **Local** badge for localhost.
- ✅ A rendering error in one page shows a recoverable message, not a blank screen (test). Navigating away resets it.
- ✅ Success feedback uses notifications (bottom-right). Errors stay inline next to what failed.

### Overview (`/`)

- ✅ Total organizations and total Platform Staff, from the existing list endpoints' `total` (`size=1`). No
  derived or invented statistics (test, browser).
- ✅ The latest five audit events (`size=5`), with links to the full audit log (test, browser).
- ✅ Quick actions: create organization, create staff account, review audit logs.
- ✅ Each panel loads and fails independently. A failing panel shows its own error and a retry button, and the
  others still show their data (test covers the isolation; the retry button itself is not exercised).

### F1. Platform Staff login and session

Route `/login`. Email + password → `POST /platform-admin/auth/login`.

- ✅ Successful login stores only the access token, in `sessionStorage`. The password is never stored (test, browser).
- ✅ The form validates before sending: email required and well-formed, password required (test, browser).
- ✅ Wrong credentials show the backend's message inline, not a session-expiry message (test, browser).
- ✅ On page load, a stored token is validated with `GET /platform-admin/auth/me` before it is trusted (test).
- ✅ Only a 401 removes a stored token. A network failure or 5xx keeps it and offers Try again / Sign out (test;
  browser with the API host blocked).
- ✅ Any token-bearing 401 during use ends the session with "Your session has ended. Please sign in again."
  (test, browser with an invalid token).
- ✅ After signing in, the user returns to the page they originally asked for, including its query string.
  External or `//` targets are refused (test, browser).
- ✅ Deactivated staff are rejected on their next request (backend re-checks `PlatformStaff.is_active`).
- ✅ Customer JWTs are rejected, and staff tokens are rejected by customer routes
  (`tests/platform_staff_auth/test_authorization.py`).
- ⚠️ The token expires after 60 minutes by default (`PLATFORM_STAFF_TOKEN_EXPIRE_MINUTES`). There is no refresh
  and no warning before expiry. The Account page shows the expiry time.
- ⚠️ Login rate limiting / lockout: none in backend code. Per-IP nginx limiting (go-live requirement G2) was
  **applied** to production on 2026-12-08 ([deployment.md §5](deployment.md#5-access-control)): per client IP
  only, not per account. Per-account limiting remains a backend workstream; account lockout is out of scope.

### F2. Organizations list

Routes `/organizations` (and the Overview at `/`). `GET /platform-admin/organizations?search&page&size`.

- ✅ Shows name (linked), mobile, email, active status and created date (test, browser).
- ✅ Search is server-side, applied on submit, and resets to page 1 (test, browser).
- ✅ Pagination (20 per page) with a "Showing a–b of n" summary (test).
- ✅ Page and search are kept in the URL (`?page=&q=`), so reloads and Back keep them (test, browser).
- ✅ Distinct empty states: none yet, no match (with clear search), or a page beyond the last one (test, browser).
- ✅ Load errors show the backend message with Try again (test).

### F3. Organization creation and provisioning

Route `/organizations/new`. `POST /platform-admin/organizations`.

- ✅ Required: organization name, owner name and owner mobile. Optional: mobile, email, GSTIN, PAN, address and
  owner email.
- ✅ Client-side validation mirrors the backend validators exactly: name non-empty, 10-digit mobiles, the email
  pattern, and the GSTIN/PAN patterns (upper-cased as the backend does). It is never stricter than the backend
  (test, browser).
- ✅ Backend 422 messages are shown on the matching fields. 409s (for example a duplicate mobile) are shown
  inline, and the form keeps its values (test).
- ✅ The request payload is unchanged from before M1: trimmed values, empty optional fields omitted, no
  operator and no password (test, asserting the exact body).
- ✅ The backend always generates the owner password (`test_owner_password_in_request_body_is_ignored`).
- ✅ The generated password is shown once, with a copy button. The buttons that leave the page are disabled
  until "I have recorded this password securely" is ticked. Until then, every other way of leaving asks
  "Discard the generated password?" with **Stay on this page** / **Leave and discard password**: sidebar,
  breadcrumbs, header links, the account menu, Sign out, programmatic navigation and browser Back/Forward
  (test, browser). Closing or reloading the tab asks for confirmation (test). The same protection applies to new
  staff passwords. A session ended by the backend (401) cannot be held; nothing on this page sends requests.
- ✅ If copying fails (no clipboard access, or permission refused), an error notification says so without
  showing the password, and the password is selected on screen for manual copying (test).
- ✅ The password is never written to browser storage, notifications or logs (test, browser). In memory it
  lives in the page's state and its create mutation; the mutation uses `gcTime: 0`, so it is dropped from
  TanStack Query's cache as soon as the page closes (test).
- ✅ Double submission is prevented, and a failed create is never retried automatically. A network failure says
  the change "may or may not have been saved" (test).
- ✅ Provisioning is atomic, with full bootstrap and a durable `ORGANIZATION_PROVISIONED` audit event (backend
  tests; audit event seen in the browser run).
- ⚠️ The generated owner password is a 6-digit number (backend `generate_temporary_password`). See status
  finding 14.

### F4. Organization details

Route `/organizations/:organizationId`. `GET /platform-admin/organizations/{id}`.

- ✅ Shows the organization fields, status badge, copyable ID, created time, contact, tax/registration (when
  present) and owner summary (name, mobile, email). No authentication fields (test, browser).
- ✅ An unknown ID (404) or a malformed one (422) shows "Organization not found" (test).
- ✅ Links to the organization's users and to its audit events (pre-filtered) (test).

### F5. Organization users (read-only)

Route `/organizations/:organizationId/users`. `GET /platform-admin/organizations/{id}/users`.

- ✅ Shows name, mobile, email, role, membership status (badge) and created date, with search and pagination
  (test, browser).
- ✅ Returns only the requested organization's users. No password hash or authentication fields (backend tests).
- ✅ Read-only. No mutation endpoints exist for organization users on the staff surface.

### F6. Organization activation / deactivation

Control on the details page. `PATCH /platform-admin/organizations/{id}/status` with `{ "active": bool }`.

- ✅ Deactivation asks for confirmation in a modal. Cancelling sends nothing (test, browser). Activation does not
  ask (unchanged behaviour).
- ✅ The response replaces the page's data, and lists and audit queries are refreshed. A success notification
  confirms the new state (test, browser).
- ✅ Failures are shown inline (test).
- ✅ Deactivation blocks customer logins and existing customer sessions; reactivation restores access (backend
  tests). A durable `ORGANIZATION_STATUS_CHANGED` event is written for both directions (backend tests; seen in
  the browser run).
- ⚠️ **Mobile UX gap:** the Android apps clear the session only on **401**. A deactivated organization returns
  **403**, so a signed-in mobile user sees failing screens instead of being signed out. Needs a decision.
- ⚠️ No reason or note is captured with a status change (the backend does not accept one).

### F7. Authorization, error handling, audit

- ✅ Every route the Console uses depends on `require_platform_staff`.
- ✅ The UI never calls the API-key routes, and no key or secret is in the source, `.env*` or the bundle
  (source and `dist/` search, 2026-12-04).
- ✅ Errors show the backend message. 422s are mapped to fields. Network failures and timeouts have explicit
  messages. The timeout also covers a response body that stalls after its headers (test). 5xx never signs the user out (test).
- ✅ A global error boundary replaces blank screens (test).
- ✅ Durable audit covers provisioning, organization status changes, staff creation and staff status changes.
- ⚠️ Platform Staff login success and failure go only to the application log, not the durable audit table.
- ⚠️ Provisioning through the API-key route goes only to the application log.
- ⚠️ There is a single staff privilege level. Every active staff member can do everything, including creating
  staff. The UI says so on the Staff and Account pages.

### Platform Staff accounts (`/staff`)

- ✅ Lists name, email, status and created date, with search and pagination. The signed-in account is marked
  "You" (test, browser).
- ✅ The signed-in account cannot be deactivated from the UI (disabled, with an explanation). The backend also
  refuses it with 409 (test, browser).
- ✅ Deactivation asks for confirmation. Activation does not. The list refreshes after a change (test, browser).
- ✅ Creating an account shows the generated 20-character password once, with the same copy and
  acknowledgement protection as organizations (test, browser).
- ❌ No way to change one's own password: there is no backend endpoint. Deferred.

### Audit Logs (`/audit-events`)

- ✅ Events show a readable label, a one-line summary from the metadata (for example "Shakti Steels: Active →
  Inactive"), the actor, the organization (linked) and the time (test, browser).
- ✅ The details dialog shows the event and target IDs and every metadata entry (test, browser).
- ✅ Filters: event type (known types), actor email (whole address, not case-sensitive, as the backend matches
  it) and organization ID. They are applied on submit and kept in the URL (test, browser).
- ✅ An incomplete organization ID is rejected in the form and never sent. A bad ID in a link is reported, not
  sent (test, browser).
- ✅ Times are shown in the viewer's local time, with UTC on hover. See the timestamp note in
  [development.md](development.md#timestamps). The local run matched the browser clock to the minute.
- ✅ Empty states distinguish "no events yet" from "no events match these filters".

### My Account (`/account`)

- ✅ Read-only: name, email, staff ID (copyable), access level, where the session is stored and when it expires.
  Sign out (test, browser).
- ✅ No password form. It explains that the backend does not offer password changes for staff.

## Non-functional requirements

| Requirement | Status |
|---|---|
| No secrets in browser code or bundle | ✅ Verified: source, `.env*` and `dist/` search, 2026-12-04 |
| Desktop-first, usable on tablet and phone | ✅ Verified (local browser run at 1280, 768 and 375 px). Wide tables scroll horizontally inside their card on phones. |
| Type check, tests and production build pass | ✅ `npm run typecheck`, `npm test`, `npm run build` in `apps/admin/`. M1 verification (2026-12-04): Windows only; the Linux build was not re-run in M1. Deployment-readiness verification (2026-12-04, uncommitted): Windows, plus a clean Linux build in WSL whose output is byte-identical to the Windows build ([status](../project/status.md#deployment-readiness-2026-12-04-uncommitted)). |
| Accessible form labels, `role="alert"` errors, `aria-current` navigation | ✅ Present. Not audited with assistive technology. |
| Deployable as a static SPA with history fallback | ✅ Verified locally (2026-12-04) under Cloudflare's local Pages runtime: no `404.html`, so deep links get `index.html`. Also on Cloudflare Pages at `https://admin.nityagati.com` (2026-12-09, public requests): `/organizations?page=1` returns `index.html` with 200. In the production smoke test (2026-12-09), opening `/organizations?page=1` directly after signing in loaded the page; see [deployment.md](deployment.md#8-production-smoke-test) |
| Security headers and Content-Security-Policy | ✅ Defined in `apps/admin/public/_headers`; 0 CSP violations across the full browser suite (local, 2026-12-04). Served at `https://admin.nityagati.com` since Batch 2 (night of 8–9 December 2026): headers present on `/`, a deep link and the JS asset (public requests, 2026-12-09); browser check of the static frontend with no visible CSP or console errors (project owner, 2026-12-09). During sign-in and read-only use in the production smoke test (2026-12-09): headers present with exactly one HSTS header, no red console errors and no visible CSP or CORS errors (project owner) |
