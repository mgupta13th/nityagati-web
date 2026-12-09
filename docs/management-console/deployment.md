# Management Console — deployment

How `apps/admin` is to be deployed to `https://admin.nityagati.com`. The Console's static files are
**published** at `https://admin.nityagati.com` (steps 5–7a, night of 8–9 December 2026). Go-live requirement G3,
the production CORS change in step 9, was **applied** on 2026-12-09. The production smoke test (step 10) **passed**
on 2026-12-09 for its agreed scope: Platform Staff sign-in and sign-out from a browser and the read-only pages, with
no writes through the Console (section 8). Console writes, session expiry and the browser check of the rate-limit
message were not part of it, so not every Console feature is verified in production
([status](../project/status.md)). The only production changes carried out so far are the steps marked **Done** in
section 7, go-live requirement G2, login rate limiting at nginx (applied 2026-12-08, section 5), and G3 (applied
2026-12-09, section 5).

Labels: **Verified** = checked in code, configuration, documentation or a local run (dated).
**Assumption** = believed but not checked. **Decision pending** = needs approval before the step that uses it.

## 1. Target architecture

```text
Browser ──HTTPS──> admin.nityagati.com  (Cloudflare Pages project "nityagati-admin"; no Cloudflare Access initially)
   │                                     static files from apps/admin/dist, headers from dist/_headers
   └──HTTPS (Bearer token, CORS)──> api.nityagati.com  (Nginx → FactoryFlow360 backend container)
                                          Platform Staff authentication + backend authorization on every request
```

- The official Console hostname is **`admin.nityagati.com`** (decided 2026-12-04).
- The Console is a static single-page app. It has no server code and no secrets. Every `VITE_*` value is public.
- It runs as a **second Cloudflare Pages project** connected to the same GitHub repository as the website,
  with its own root directory. The website project changes in one place only: its build watch paths, in
  step 3a (D5).
- **Initial deployment without Cloudflare Access** (decided 2026-12-04, D10). Activating Zero Trust Free
  requires a payment card, which may take about 10 days to arrange. Until then the Console relies on
  application-level security only:
  - Platform Staff authentication (sign-in with email and password, short-lived staff token);
  - backend authorization on every request: `require_platform_staff` on every `/platform-admin/*` route except
    sign-in;
  - login rate limiting (go-live requirement G2, section 5; **applied** to production nginx and verified
    2026-12-08; per client IP only);
  - restricted production CORS: only `https://admin.nityagati.com` (go-live requirement G3; **applied** to
    production and verified 2026-12-09).
- **Backend authorization is mandatory regardless of hostname.** The static files grant nothing. The API at
  `api.nityagati.com` is reachable directly from the internet with or without Access, because it is not
  behind Cloudflare. Every request is authorized by the backend.
- **Cloudflare Access is deferred, not rejected.** When payment-card access is available, revisit Zero Trust
  Free and add Access as an additional layer in front of the Console (section 5). It adds to the requirements
  above and never replaces them.
- `nityagati-admin.pages.dev` and its per-deployment URLs are **not official user-facing addresses** (section 5).
- The backend must allow the Console origin through CORS. That is a production backend configuration change.

### Facts this relies on

| Fact | Status |
|---|---|
| The website deploys from this repository through Cloudflare Pages Git integration; every push to `develop` deploys it | Verified ([AGENTS.md](../../AGENTS.md), status.md) |
| The website's Pages project is `nityagati-web`: root directory **`apps/website`**, build command **`npm run build`**, output directory **`out`**, build system **V3**, production branch **`develop`**, automatic production deployments **enabled**, build watch paths **`*`** at the time of reading (every push to `develop` built and deployed the website; changed by D5 in step 3a, see section 7). Preview deployments are public by default; their restriction is **not enabled**. **No** environment variables are shown in the dashboard. Its build log shows Node.js **22.23.4** and npm **10.9.9** | **Verified** 2026-12-04: Cloudflare dashboard screenshots shared by the project owner. Project name also in the GitHub check run on `1f40eaf` |
| Whether the website's Node.js 22.23.4 comes from an explicit `NODE_VERSION` setting or the build-image default | **Not yet verified** |
| `nityagati.com` is a Cloudflare zone | **Verified** 2026-12-04: its nameservers are `dante.ns.cloudflare.com` and `destiny.ns.cloudflare.com` (public DNS) |
| `admin.nityagati.com` has no DNS record | **Verified** 2026-12-04: NXDOMAIN (public DNS). **Superseded** by step 7 (night of 8–9 December 2026): Pages created the record; the hostname resolves to Cloudflare |
| `api.nityagati.com` is not proxied by Cloudflare: it resolves to the VPS and is served by nginx, so zone features (including zone HSTS) do not apply to it | **Verified** 2026-12-04 (public DNS, response headers). Re-confirmed 2026-12-08 by the project owner in the Cloudflare dashboard: A record `187.127.140.207`, proxy status DNS only (grey cloud). The AAAA DNS check returned no result (2026-12-08). Recorded in FactoryFlow360 `docs/ops/nginx.md` §7 |
| Zone-level HSTS is **off** | **Verified** 2026-12-04: Cloudflare dashboard (project owner). `https://nityagati.com/` and `https://www.nityagati.com/` send no `Strict-Transport-Security` header (public request) |
| Cloudflare Zero Trust: the Free plan is available on the account but **not activated**. Activation requires payment-card details, which may take about 10 days to arrange | **Verified** 2026-12-04: Cloudflare dashboard (project owner). Cloudflare's plan page lists Free at $0 for up to 50 users (read 2026-12-04). Card requirement: reported by the project owner, 2026-12-04 |
| Cloudflare Pages has **no setting that disables** a project's `pages.dev` subdomain. Cloudflare's documented method ("Disable access to `*.pages.dev` subdomain") is to redirect `<project>.pages.dev` to the custom domain with a Bulk Redirect and to put Access over the preview URLs. Whether the redirect also covers per-deployment `<hash>.<project>.pages.dev` URLs is not documented | **Verified** 2026-12-04: Cloudflare docs, *Custom domains* and *Redirecting `*.pages.dev` to a custom domain* |
| Bulk Redirects are available on all Cloudflare plans. Free quotas: 15 Bulk Redirect rules, 5 lists, 10,000 URL redirects. The hostname's traffic must be proxied by Cloudflare. No payment-method requirement is stated | **Verified** 2026-12-04: Cloudflare docs, *URL forwarding* and *Create Bulk Redirects in the dashboard* |
| In production, anonymous requests to `/platform-admin/organizations`, `/platform-admin/staff`, `/platform-admin/audit-events` and `/platform-admin/auth/me` return **401** | **Verified** 2026-12-04: anonymous GET requests, status codes only (security audit) |
| In production, `/docs`, `/redoc` and `/openapi.json` are public (200). The schema lists every `/platform-admin` path, including the API-key routes | **Verified** 2026-12-04: anonymous GET requests (security audit, finding 29 in status.md) |
| The backend has **no login rate limiting** and no account lockout. Production nginx (1.24.0) has no `limit_req` or `limit_req_zone` directive | **Verified** 2026-12-04: code review of FactoryFlow360 `backend/app` and `requirements.txt` (status finding 12). nginx: read-only production check reported by the project owner, 2026-12-07. **The nginx part is superseded:** per-IP login rate limiting (G2) was applied to production nginx on 2026-12-08 (section 5). The backend part is unchanged |
| `scripts/create_platform_staff.py`, which created the production staff account, accepts any non-empty password. The system cannot verify the strength of the production staff password (it stores only a bcrypt hash) | **Verified** 2026-12-04: code review (status finding 28). Password strength: not technically verifiable; confirmed by the project owner on 2026-12-07 (G1, section 5) |
| A project's `pages.dev` hostname and its per-deployment URLs (`<hash>.<project>.pages.dev`, production deployments included) are public unless protected | **Verified** 2026-12-04 on the website project: `nityagati-web.pages.dev` and `15f18162.nityagati-web.pages.dev` (the production deployment of `1f40eaf`) both return 200 without authentication |
| One repository can feed up to 5 Pages projects with different root directories; every push builds every connected project unless build watch paths say otherwise | Verified (Cloudflare Pages docs, *Monorepos*, *Build watch paths*, read 2026-12-04) |
| Without a top-level `404.html`, Pages serves `index.html` for unknown paths (SPA fallback). `dist/` has no `404.html` | Verified (docs, *Serving Pages*; local `wrangler pages dev`, 2026-12-04) |
| `_headers` in the output directory applies to static responses, max 100 rules | Verified (docs, *Headers*; local run) |
| Preview deployments are public by default and carry `X-Robots-Tag: noindex` | Verified (docs, *Preview deployments*) |
| Custom domains must be added in the Pages project first; a hand-made CNAME first gives a 522 | Verified (docs, *Custom domains*) |
| A custom domain **cannot be added while a Cloudflare Access policy is already enabled on that domain**; the Access application is created after the domain (relevant when Access is added later) | Verified (docs, Pages *Known issues*, read 2026-12-04) |
| Access must let `/.well-known/acme-challenge/*` through, or the custom domain's certificate cannot be validated or renewed (relevant when Access is added later) | Verified (same page) |
| `_headers` applies to Pages static responses only. Responses Cloudflare generates at the edge (Access login and redirects, challenge pages) are not covered | Verified for static responses (docs, *Headers*); other responses are not mentioned there |
| Zone-wide HSTS is applied per hostname. What happens when the application already sends its own HSTS header is not documented | Verified / **unknown** (docs, *HTTP Strict Transport Security*). Not relevant while zone HSTS stays off (D6). Checked in steps 6, 8 and smoke test item 2 |
| `NODE_VERSION` pins the Node.js version. The website's V3 build uses Node.js 22.23.4 and npm 10.9.9, the same versions as the local Linux verification build (section 6) | Pinning: verified (docs, *Build image*). Website versions: verified (build log, 2026-12-04). Whether 22.23.4 comes from an explicit `NODE_VERSION` setting or the build-image default: **not yet verified** |
| Web Analytics for the `nityagati.com` site is in automatic setup (RUM, "Enable, excluding visitor data in the EU"), which injects its beacon into every proxied hostname of the zone, `admin.nityagati.com` included. Web Analytics rules that limit it by hostname or path need the Pro plan or higher; the zone is on Free. A Configuration Rule with *Disable Real User Monitoring (RUM)* turns Web Analytics off for matching requests, overrides Web Analytics rules, and is available on Free (10 rules) | **Verified** 2026-12-09: Web Analytics settings in the dashboard (project owner); the injected beacon seen on both hostnames with the same site token (public requests with a browser `User-Agent`; plain `curl` does not get it); Cloudflare docs, *Configuration Rules settings* and *Web Analytics limits* (read 2026-12-09) |
| A production PostgreSQL session reports `TimeZone` = `Etc/UTC`. This supports the application's assumption that timestamps are UTC; it does not by itself prove what the backend's own sessions store. The Console's timestamp display was verified against the existing audit event in smoke test item 8 | **Verified** 2026-12-04: read-only query on production (project owner). Per-role or per-database timezone settings: not recorded. Display: **verified** 2026-12-09 (smoke test item 8, section 8): the Console showed the event's stored time as UTC and the same instant in IST |
| Production has **one active** Platform Staff account. No test account was identified | **Verified** 2026-12-04: read-only query on production (project owner). No email addresses or other personal data were recorded |

## 2. Prerequisites

All of these must be true before step 4 of the procedure (the push).

1. The Console changes are reviewed and committed on `develop` (lockfile security update, `_headers`, Zod
   `jitless`, this document).
2. Local verification passed on the commit to deploy: `npm ci`, `npm run typecheck`, `npm test`,
   `npm run build`, the headless browser suite, and the local header check (section 6).
3. A clean Linux build matches the Windows build (done 2026-12-04, section 6).
4. Approvals for every production step (Cloudflare, DNS, VPS, push).
5. The website's build watch paths approved in D5 are applied and verified (step 3a).

Before go-live, which is the CORS change in step 9 (the first moment the Console can sign in from a browser):

6. Go-live security requirements **G1** (strong staff password) and **G2** (login rate limiting) are applied and
   verified (step 8). **G3** (restricted CORS) is applied in step 9 (section 5).
7. D9 stays in force: no real organization provisioning through the Console.

## 3. Pages project configuration

| Setting | Value | Why |
|---|---|---|
| Project name | `nityagati-admin` (any unique name) | The `*.pages.dev` hostname derives from it |
| Git repository | `mgupta13th/nityagati-web` | Same repository as the website |
| Production branch | `develop` (D3, decided 2026-12-04) | Matches the website and the repository's default branch |
| Automatic production deployments | Enabled (D3, decided 2026-12-04) | A push to `develop` that changes the Console deploys it |
| Framework preset | None | Plain Vite build |
| Root directory | `apps/admin` | ADR-0006: each app installs and builds from its own directory |
| Build command | `npm ci && npm run build` | Lockfile-exact install, then `tsc --noEmit && vite build` |
| Build output directory | `dist` | Relative to the root directory |
| Environment variable `SKIP_DEPENDENCY_INSTALL` | `1` | Avoids Pages' own install step; `npm ci` in the build command is the only install |
| Environment variable `NODE_VERSION` | `22` | Project-level pin. Do **not** add `.nvmrc` / `.node-version` at the repository root: they also change the website build (AGENTS.md) |
| Environment variable `VITE_SERVER_TIMESTAMPS` | Not set (`utc`). The smoke test (2026-12-09, item 8) showed the displayed time matches the database, so it stays unset | `.env.production` does not set it |
| Build watch paths | Include `apps/admin/*` | Website-only pushes do not rebuild the Console |
| Preview deployments | **None** (Branch control: "None"; D3, decided 2026-12-04) | Previews would be public builds that talk to the production API; CORS would block them, but they need not exist |

`VITE_API_BASE_URL` comes from the committed `apps/admin/.env.production` (`https://api.nityagati.com`). An
environment variable of the same name set in Pages would override it. If it is ever changed, `connect-src` in
`public/_headers` must change with it.

No secrets are configured in Pages. The build needs none.

**Applied** in step 5 (night of 8–9 December 2026; read back in the dashboard by the project owner): project
`nityagati-admin`, repository `mgupta13th/nityagati-web`, production branch `develop`, automatic production
deployments enabled, preview deployments None, root directory `apps/admin`, build command `npm ci && npm run build`,
output directory `dist`, build system version 3, production variables exactly `NODE_VERSION=22` and
`SKIP_DEPENDENCY_INSTALL=1` (so no `VITE_API_BASE_URL` and no `VITE_SERVER_TIMESTAMPS`). Framework preset: not
recorded. Build watch paths: the include field read back **empty** after creation (Cloudflare's documentation gives
the default as `*` but does not say what an empty field does); the project owner then set include `apps/admin/*`,
exclude empty. Whether saving it started a build was not recorded. Cloudflare's `*` also matches `/`, so the
pattern covers every file below `apps/admin/` (docs, *Build watch paths*, read 2026-12-09). **Verified for a
documentation-only push:** the push of `75f7430` (2026-12-09, `docs/` only) appears in the project's deployment
list with "No deployment available", and the latest successful deployment is still `ac0712d` (Cloudflare dashboard,
project owner). The documentation-only push of `a136d8f` (2026-12-09) showed the same: "No deployment available",
latest successful deployment still `ac0712d` (smoke test pre-check A2, section 8). Not yet observed: that a push
changing `apps/admin/` creates a deployment (section 10).

## 4. Security headers

`apps/admin/public/_headers` is copied unchanged into `dist/_headers`. Pages applies it to every static
response, including the `index.html` fallback for client-side routes.

| Header | Value | Reason |
|---|---|---|
| `Content-Security-Policy` | see below | Limits what the page can load or send. The main XSS mitigation for the `sessionStorage` token (ADR-0003) |
| `X-Frame-Options` | `DENY` | No framing (also `frame-ancestors 'none'`) |
| `Referrer-Policy` | `no-referrer` | No Console URLs (which can contain organization IDs and filters) leak to other sites |
| `Permissions-Policy` | camera, microphone, geolocation, payment, usb, serial, bluetooth, hid all `()` | Features the Console never uses. Clipboard writing stays allowed (Copy password) |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolates the window from cross-origin openers |
| `Cross-Origin-Resource-Policy` | `same-origin` | Other sites cannot embed the Console's files |
| `Strict-Transport-Security` | `max-age=31536000` | This host only: no `includeSubDomains`, no `preload`. Zone-level HSTS stays off (D6, decided 2026-12-04), so this is the only HSTS header |
| `X-Robots-Tag` | `noindex, nofollow` | Also set in `index.html`; covers assets and the `*.pages.dev` hostname |
| `! Access-Control-Allow-Origin` | removes Pages' default `*` | The Console's files have no reason to be readable cross-origin |
| `Cache-Control` on `/assets/*` | `public, max-age=31536000, immutable` | File names carry a content hash |

Pages also adds `X-Content-Type-Options: nosniff` by default (verified locally).

### Content-Security-Policy

```text
default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline';
connect-src https://api.nityagati.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
```

- `default-src 'none'`: everything not listed is blocked: images, fonts, frames, workers, media, manifests.
  The Console uses system fonts and inline SVG icons, so it needs none of them.
- `script-src 'self'`: only the bundled script. No inline scripts, no `eval`.
- `style-src 'self' 'unsafe-inline'`: **required by Mantine**, which injects `<style>` elements and style
  attributes at runtime. Without it the theme is lost (tested: the primary button falls back to Mantine's
  default blue and the theme font is not applied).
- `connect-src https://api.nityagati.com`: the only network destination.
- `form-action 'none'`: forms are submitted by JavaScript only. If the app failed to load, a native
  submission of the sign-in form would put the email and password into the page URL; this blocks it
  (tested).
- Zod 4 normally probes for `eval` with `new Function("")`, which a strict CSP reports as a violation on every
  page load (harmless, but noisy). `src/lib/validation.ts` sets `z.config({ jitless: true })` to skip the
  probe, so normal use produces **zero** CSP violations.

### Test evidence (2026-12-04, local)

Served with `wrangler pages dev` 4.171.0 (Cloudflare's local Pages runtime, which applies `_headers` and the
SPA fallback), headless Chrome:

- **Production build, committed `_headers`**, requests to `api.nityagati.com` blocked inside the test browser
  (nothing was sent to production):
  - every header above present on `/`, a deep link and `/assets/*`; no `Access-Control-Allow-Origin`;
  - deep links (`/organizations/aaaa/users?q=x`) return `index.html` with status 200; `_headers` itself is not
    served;
  - sign-in page renders with the brand theme (`rgb(11, 30, 61)` primary button, system font), validation
    works, and a sign-in attempt goes to the allowed API origin: **0 CSP violations**;
  - negative controls, all blocked and reported: inline script, external script, `fetch` to another origin,
    external image, native form submission (`form-action`); the password never reached the URL.
- **Full 38-step browser suite under the same headers** against a production-mode build (only `connect-src`
  changed to the local test API): **38/38 passed, 0 CSP violations, 0 console errors.**

### Production check (2026-12-09, `admin.nityagati.com`)

The outside check below used public, unauthenticated requests to the static site only and sent nothing to the API.
The project owner's Batch 2 checks also included an API preflight, recorded under G3 (section 5).

- **Project owner** (dashboard and `curl`): HTTP 200 over a valid certificate; CSP (with `connect-src
  https://api.nityagati.com`), HSTS, COOP, CORP, Permissions-Policy, Referrer-Policy, X-Content-Type-Options,
  X-Frame-Options and X-Robots-Tag present; exactly one `Strict-Transport-Security: max-age=31536000`.
- **Outside check from a development machine** (00:58 IST, 2026-12-09):
  - `/`, the deep link `/organizations?page=1` and the JS asset return 200. Each carries every header in the table
    above with the values above, exactly one HSTS header and no `Access-Control-Allow-Origin`.
  - The asset has `Cache-Control: public, max-age=31536000, immutable`.
  - `/_headers` returns the SPA fallback page, not the file. `/index.html` redirects (308) to `/`.
  - The served JS, CSS and root page are **byte-identical** (SHA-256) to the local production build of the same
    Console code that passed the tests and the browser suite (section 6). The Pages build of `ac0712d` therefore
    produced the verified output.
- **Browser check after the Web Analytics Configuration Rule** (2026-12-09, project owner, DevTools): **passed** for
  the static frontend.
  - Network filter `cloudflareinsights`: 0 matching requests out of 12.
  - All visible JavaScript requests, all 4 CSS requests and all 4 document requests returned 200.
  - Console: no visible red errors, and no visible CSP or JavaScript loading errors.
  - Scope: the static files only. It does not verify communication with the API or Platform Staff sign-in. Those
    needed G3 (step 9, applied 2026-12-09) and were verified in a browser in the smoke test on 2026-12-09
    (section 8), where item 3 also passed during sign-in and use: no red console errors and no visible CSP or
    CORS errors.

### Local header check for future changes

Any change to `_headers`, Mantine, or code that loads resources must repeat this:

```bash
cd apps/admin && npm run build
npx wrangler@4 pages dev dist --ip 127.0.0.1 --port 8788   # install wrangler outside the project
```

Then open `http://127.0.0.1:8788/login` in a browser with DevTools open, block `api.nityagati.com`
(DevTools → Network request blocking), and check the console for "Refused to …" CSP messages. Never sign in
from a local build against production.

## 5. Access control

### Security model for the initial deployment (D10)

Without Cloudflare Access, application-level security is the only control in front of the Console. The
requirements below come from the security audit of 2026-12-04 (status.md, *Security audit*). G1–G3 must be met
before go-live, which is the CORS change in step 9. G1 is satisfied by owner confirmation (2026-12-07). G2 was
**applied** to production nginx and verified by the project owner on 2026-12-08, after a local rehearsal the same
day. G3 was **applied** to production and verified by the project owner on 2026-12-09; sign-in from a browser was
verified in the smoke test the same day (section 8).

| # | Requirement | How | Verify | State |
|---|---|---|---|---|
| G1 | Strong Platform Staff password | The project owner confirms that the production staff account's password is at least 16 random characters and used nowhere else. If that cannot be confirmed, replace the account: create a new one with FactoryFlow360 `scripts/create_platform_staff.py` using a generated password of at least 20 characters; after step 9, sign in with it and deactivate the old account. These are production writes and need separate approval | The confirmation is recorded in status.md, never the password. If replaced: the old account shows Inactive and the new one signs in | **Satisfied by owner confirmation (2026-12-07):** The existing Platform Staff password is randomly generated, exceeds 20 characters, and is unique to this account. Password strength and uniqueness are not technically verifiable by the system. Password storage uses bcrypt. No default or hardcoded Platform Staff credentials were found (read-only code review, 2026-12-07). |
| G2 | Login rate limiting on `POST /platform-admin/auth/login`, recommended also on the customer `POST /auth/login` | nginx `limit_req` per client IP (design approved for preparation 2026-12-07): staff 6/minute, burst 5; customer 30/minute, burst 30; `POST` only; HTTP 429 with `{"detail":"Too many sign-in attempts. Try again in a minute."}` and `Retry-After: 60`; exact-match locations; no account lockout; no backend change. Configuration, apply and rollback procedure: FactoryFlow360 `docs/ops/nginx.md` §7. A VPS change that needs separate approval | FactoryFlow360 `docs/ops/nginx.md` §7.7: probes with an email (`g2-probe@invalid.example`) and a mobile number (`0000000000`) that have no account, from an address no real user shares. Requests above the limit are rejected (HTTP 429) and a normal sign-in still works | **Applied and production-verified 2026-12-08** (project owner; FactoryFlow360 `docs/ops/nginx.md` §7.8). Production results: staff requests 1–6 `401`, 7–10 `429`; customer requests 1–31 `401`, 32–35 `429`; correct JSON body; the 429 carried `Retry-After: 60`, `Content-Type: application/json`, `Access-Control-Allow-Origin: https://admin.nityagati.com` and `Vary: Origin`; `nginx -t` passed before the reload and again at the end, the reload succeeded, nginx `active`. Normal sign-in after the limit (step 8): the FactoryFlow360 production Android app signed in with an existing active account at least 60 seconds after the probes, and the home screen opened. **Confirmed by the project owner**; its server-side status in the nginx logs is **unverified**. Not yet recorded: the `429` for other origins and without `Origin`, the preflight and `/health` checks (`nginx.md` §7.8). Earlier, local only: prepared and rehearsed on 2026-12-08 (nginx 1.24.0 in Docker, local backend on a disposable database): limits, `POST`-only counting, independent limits per endpoint, the 429 body and `Retry-After`, and preserved proxy headers behaved as designed. Decided 2026-12-08 by the project owner: exact-origin CORS for `https://admin.nityagati.com` on this 429 (section 10). Scope: per client IP only; not per account, not complete brute-force protection |
| G3 | Restricted production CORS | Step 9 adds exactly `https://admin.nityagati.com` to `CORS_ALLOWED_ORIGINS`: no `pages.dev` origin, no wildcard. Read `CORS_ALLOW_ORIGIN_REGEX` in production; if the localhost default is active there, set it to empty. Production values read in step 3 (2026-12-08): both are **empty**, in the env file and in the running backend, so step 9 sets `CORS_ALLOWED_ORIGINS=https://admin.nityagati.com` and leaves `CORS_ALLOW_ORIGIN_REGEX=` empty | The preflight checks after step 9, including a refused `https://nityagati-admin.pages.dev` | **Applied and production-verified 2026-12-09** (project owner; FactoryFlow360 `docs/backend/production_deployment.md` §49). `CORS_ALLOWED_ORIGINS=https://admin.nityagati.com`; `CORS_ALLOW_ORIGIN_REGEX` stays empty; the env file was backed up first and only that one line changed; the backend was recreated from the same image (`--no-deps --no-build`), the database was not. Running backend: `['https://admin.nityagati.com']` and `None`. Through `https://api.nityagati.com`: preflights from `https://admin.nityagati.com` to `/platform-admin/auth/login` and `/platform-admin/auth/me` returned `200` with exactly that origin, no wildcard and no credentials header; preflights from `https://example.com`, `https://nityagati-admin.pages.dev` and `http://localhost:3000` returned `400 Disallowed CORS origin` with no allow-origin header; `/health` returned `200` with the Console origin (exact allow-origin) and without `Origin` (none); `/health/db` returned `200`. A FactoryFlow360 production Android app sign-in succeeded and opened the home screen, **confirmed by the project owner**; its server-side status is **unverified**. **Not verified by G3:** sign-in from a browser and the smoke test (step 10); the smoke test on 2026-12-09 verified sign-in from a browser (section 8). Before G3, during Batch 2 (night of 8–9 December 2026, project owner): the preflight from `https://admin.nityagati.com` returned **400 `Disallowed CORS origin`**, and a sign-in attempt at `https://admin.nityagati.com/login` showed the Console's network-failure message, while `https://api.nityagati.com/health` answered normally |

D9 also stays in force: no real organization provisioning through the Console until the owner-password finding
(finding 14) is fixed.

What the backend already enforces (verified 2026-12-04 by code review, 137 passing backend tests and anonymous
production requests):

- Every `/platform-admin/*` route except `POST /platform-admin/auth/login` requires a valid Platform Staff token
  (`require_platform_staff`, attached to each router); production answers 401 without one.
- The token is signed with its own secret, expires (60 minutes by default), must carry `scope=platform_staff`,
  and the account is re-read on every request: a deactivated account loses its sessions on the next request.
- Customer tokens are rejected on every Platform Staff route, and staff tokens on customer routes.
- The acting staff member is taken from the token, never from the request body.

Audit recommendations that remain after go-live (not go-live blockers, tracked as findings in status.md):
turn off `/docs`, `/redoc` and `/openapi.json` in production; record failed logins durably and alert on them;
make login take the same time for unknown emails and match staff emails without regard to case; enforce a
password rule in `create_platform_staff.py`; bound `PLATFORM_STAFF_TOKEN_EXPIRE_MINUTES`; add a staff password
change and server-side token revocation; add staff MFA.

Risks that remain without a perimeter layer: a single factor (a phished or reused password gives full access);
the sign-in page and API are public and discoverable; a stolen token works until it expires; repeated sign-in
attempts cost the server a bcrypt check each (G2 limits this per address, not against many addresses); no
restriction by network or device; no staff roles.

### `pages.dev` hostnames

`nityagati-admin.pages.dev` and every `<hash>.nityagati-admin.pages.dev` deployment URL are **not official
user-facing addresses** (decided 2026-12-04). Staff use only `https://admin.nityagati.com`.

- Cloudflare Pages has **no setting to disable** the `pages.dev` subdomain (section 1). Do not describe it as
  disabled.
- Cloudflare's documented method is a Bulk Redirect (step 7a): source `nityagati-admin.pages.dev`, target
  `https://admin.nityagati.com`, status 301, with *Preserve query string*, *Subpath matching*, *Preserve path
  suffix* and *Include subdomains*. Whether it also redirects the per-deployment `<hash>` URLs is not documented.
  **Applied** (night of 8–9 December 2026, project owner): list `nityagati_admin_pages_dev` active, its rule
  enabled. Verified: `/` and `/organizations?page=1` redirect (301) to the same path and query on
  `https://admin.nityagati.com`, and the deployment URL `https://eddaed3e.nityagati-admin.pages.dev/` redirects (301)
  too. Only that one deployment URL was checked. This is a redirect, not a disabled hostname.
- Preview deployments are off (D3), so the only per-deployment URLs are those of production deployments.
- Any `pages.dev` URL that still serves the Console serves only the same public static files. They cannot sign
  in, because production CORS allows only `https://admin.nityagati.com` (G3); a preflight from
  `https://nityagati-admin.pages.dev` was refused on 2026-12-09. Backend authorization applies to every request
  either way.
- Protecting these URLs with Access is deferred together with Access.

### Cloudflare Access (deferred)

Deferred 2026-12-04 (D10), **not rejected**: Zero Trust Free activation needs payment-card details. When they
are available, revisit Zero Trust Free and add Access as an additional layer. It must not replace G1–G3,
backend authorization or D9. The custom domain will already exist by then, which is the order Cloudflare
requires (an Access policy cannot already be enabled on a domain when it is added). The plan below is kept
for that step; none of it is part of the initial deployment.

#### Custom domain `admin.nityagati.com`

| Setting | Value |
|---|---|
| Application type | Self-hosted |
| Application domain | `admin.nityagati.com` |
| Policy | Allow: the explicit list of Nityagati staff emails, or the Nityagati email domain if every address on it is staff (decision at setup time) |
| Identity method | One-time PIN by email or the company identity provider |
| Session duration | Not longer than a working day (for example 8 or 24 hours) |
| Certificate-validation exception | A **Bypass** policy (or a separate Access application with a Bypass action) for exactly `admin.nityagati.com/.well-known/acme-challenge/*`, and nothing else. Do not bypass `/.well-known/*` or any wider path |
| `CF_Authorization` cookie: HttpOnly | **On** (new applications default to off) |
| `CF_Authorization` cookie: SameSite | **Lax** |
| Binding cookie | Optional. If enabled, keep Zaraz off (the combination can cause a redirect loop) |

Verify during setup:

- after signing in through Access, the browser holds a `CF_Authorization` cookie for `admin.nityagati.com`
  marked **HttpOnly** and **SameSite=Lax** (DevTools → Application → Cookies), and `document.cookie` in the
  console does not show it;
- `https://admin.nityagati.com/.well-known/acme-challenge/test` reaches Pages without an Access login (any
  Pages response is fine, the path only needs to be reachable), while `https://admin.nityagati.com/` and
  `https://admin.nityagati.com/.well-known/other` show the Access login;
- the certificate for `admin.nityagati.com` is active in the Pages project.

#### Access for the `pages.dev` hostnames

When Access is added, it also covers `nityagati-admin.pages.dev` and every `*.nityagati-admin.pages.dev` URL.
Every deployment, production included, has its own public `<hash>.nityagati-admin.pages.dev` URL (section 1).

A self-hosted Access application cannot be created for `pages.dev` directly: self-hosted application domains
must belong to an active zone in the account. Cloudflare's documented procedure (Pages *Known issues*, "Enable
Access on your `*.pages.dev` domain", read 2026-12-04):

1. Pages project → Settings → General → **Enable access policy**. This creates an Access application for
   `*.nityagati-admin.pages.dev` (deployment and preview URLs).
2. In Zero Trust, edit that application: under Public hostname, delete the `*` from Subdomain and save. It then
   covers `nityagati-admin.pages.dev`.
3. Select **Enable access policy** again. This recreates the protection for `*.nityagati-admin.pages.dev`.
4. Give these applications the same Allow policy as the custom domain. The policy the toggle creates by default
   is not documented: check it.

Do this **after** the custom domain's Access application exists. Cloudflare's known issues say that when
`pages.dev` is protected and the custom domain has no Access application, an Access screen renders on the
custom domain but does not work. Whether that would also block the custom domain's certificate validation is
not documented.

Not documented, verify instead: that step 2 covers exactly the bare `nityagati-admin.pages.dev` hostname. These
applications are separate from the custom domain's: adding or removing a staff member means changing each of
them.

Verify, in a private browser window:

- `https://nityagati-admin.pages.dev/` shows the Access login;
- a deployment URL from the project's Deployments list (`https://<hash>.nityagati-admin.pages.dev/`) shows the
  Access login.

### Cloudflare zone features on `admin.nityagati.com`

Some zone features inject scripts into HTML. Under the Console's CSP they are either blocked (console errors) or
break the app. Check their state for this hostname before step 7 and again in the smoke test. **Do not loosen
the CSP for them, and never add `'unsafe-eval'`.**

| Feature | Effect under the CSP | Required state |
|---|---|---|
| Rocket Loader | Rewrites and defers scripts, loads from `ajax.cloudflare.com` | **Off** (it can break the app) |
| Web Analytics (automatic setup for proxied sites, or enabled on the Pages project) | Beacon script from `static.cloudflareinsights.com` is blocked | **Off** for this hostname and project |
| Zaraz | Rewrites CSP headers; not supported with Access self-hosted applications | **Off** |
| Bot Fight Mode / JavaScript Detections | Script from `/cdn-cgi/challenge-platform/` is allowed (`'self'`); its inline snippet is blocked without a nonce: console error, no functional effect | Prefer off for this hostname; if on, record the expected console error |
| Email Address Obfuscation | Same-origin decode script; the Console's HTML contains no email addresses, so nothing is injected | No action |
| Zone-level HSTS | Unknown interaction with the header from `_headers` | **Off** (verified 2026-12-04) and stays off (D6, decided 2026-12-04). The response must carry **exactly one** `Strict-Transport-Security` header, the one from `_headers` |

State recorded before and after step 7 (night of 8–9 December 2026):

| Feature | State | Evidence |
|---|---|---|
| Rocket Loader | **Off** | Dashboard (project owner) |
| Web Analytics, Pages project | **Disabled** | Dashboard (project owner) |
| Web Analytics, zone automatic setup | **On** for the `nityagati.com` site ("Enable, excluding visitor data in the EU"); hostname rules need Pro or higher. Before the rule below, the beacon was injected into `admin.nityagati.com` for browser requests (the CSP blocked it, so nothing was sent) | Dashboard (project owner); public requests, 2026-12-09 |
| Web Analytics, `admin.nityagati.com` | **Turned off for this hostname only** by the Configuration Rule `Console: no Web Analytics`: expression `(http.host eq "admin.nityagati.com")`, *Disable Real User Monitoring (RUM)* On, no other setting. Rollback: disable or delete the rule. After the rule, browser-`User-Agent` requests to `/`, `/login` and `/organizations?page=1` return HTML byte-identical to the build (no beacon), and `https://nityagati.com/` still carries its beacon | Rule: dashboard (project owner). Effect: public requests, 02:05 IST 2026-12-09. Browser check with DevTools (project owner, 2026-12-09): **passed**: 0 `cloudflareinsights` requests out of 12, no visible CSP or console errors (section 4) |
| Zaraz | **Inactive** | Dashboard (project owner). No Zaraz script in the HTML and the CSP header unchanged (public requests, 2026-12-09) |
| Zone-level HSTS | **Off** (dashboard offers "Enable HSTS"); exactly one HSTS header on the custom domain | Dashboard and `curl` (project owner); public requests, 2026-12-09 |
| Bot Fight Mode / JavaScript Detections | **Not checked in the dashboard.** No `/cdn-cgi/challenge-platform/` script in the HTML for a browser-`User-Agent` request | Public requests, 2026-12-09 |
| Email Address Obfuscation | **Not checked in the dashboard** (no action required). No decode script in the HTML | Public requests, 2026-12-09 |

Notes:

- Access, once added, protects only the Console's static files. API calls go to `api.nityagati.com`, which is
  not behind Cloudflare, with or without Access. The Console sends no cookies (CORS `allow_credentials=False`),
  so Access would not interfere with the API.
- The project's `pages.dev` hostnames are separate from the custom domain. See
  [`pages.dev` hostnames](#pagesdev-hostnames).
- Access is not a substitute for backend authorization, G1–G3 or the owner-password fix (finding 14).

## 6. Pre-deployment verification (local)

Done 2026-12-04 on Windows 11 and WSL Ubuntu 22.04 (details in [status](../project/status.md)):

- `npm ci`, `npm run typecheck`, `npm test` (97 tests), `npm run build`, `npm audit` (0 vulnerabilities).
- 38-step headless browser suite against the Vite dev server, and again under the production headers.
- Clean Linux build in WSL with the official Node.js 22.23.4 tarball (the locally verified build version;
  Cloudflare's default remains unconfirmed, and the Pages project will explicitly pin `NODE_VERSION=22`).
  SHA-256 verified: `npm ci` from the lockfile, build output **byte-identical** to the Windows build.

## 7. Deployment procedure

Each step needs approval. Stop at the first unexpected result.

| # | Step | Production? | Check before moving on |
|---|---|---|---|
| 1 | Commit the reviewed changes on `develop` | No | `git status` clean |
| 2 | Read, without changing, the website Pages project settings (root directory, build command, output, watch paths, Node version, production branch) and record them in status.md | Read only | Settings recorded. **Done** 2026-12-04 from dashboard screenshots (section 1). Not yet verified: whether the website's Node.js 22.23.4 comes from an explicit `NODE_VERSION` setting or the build-image default |
| 3 | Read the current `CORS_ALLOWED_ORIGINS` value on the VPS (`docker-compose.prod.env`) without printing other values | Read only | Value recorded. **Done** 2026-12-08 (read-only commands run by the project owner; only the two CORS lines printed): `CORS_ALLOWED_ORIGINS=` and `CORS_ALLOW_ORIGIN_REGEX=` are both **empty** in `docker-compose.prod.env`, and the running backend reports both as empty (`[]`) |
| 3a | Website Pages project → Settings → Build → Build watch paths: set the include paths approved in D5 (`apps/website/*`, `package.json`, `.npmrc`, `.nvmrc`, `.node-version`), exclude paths empty. Change nothing else on the website project. **Must be done and verified before step 4** | Yes (website project setting) | The setting reads back exactly those five include paths and no exclude paths. Screenshots before and after show no other setting changed. **Done** 2026-12-04: confirmed by the project owner before the push |
| 4 | Push `develop`. **Only after step 3a is verified.** Cloudflare ignores watch paths for a push with 20 or more commits or 3000 or more changed files (docs, *Build watch paths*, read 2026-12-04); keep the push below both | Yes | The push changes nothing under `apps/website/` or the root build files, so: no new website deployment and no Cloudflare Pages check on the pushed commit; `https://nityagati.com` and its pages unchanged. If a website build starts anyway, let it finish, check the site, and stop before step 5. **Done** 2026-12-04: pushed `1f40eaf..dfbff9c` (7 commits). No check run or commit status on `dfbff9c` during 6½ minutes of polling; `https://nityagati.com` returned 200. Website Deployments list, checked during Batch 2 (night of 8–9 December 2026, project owner): the latest successful website deployment is still `1f40eaf`, so neither this push nor the later documentation-only pushes (`dfbff9c..ac0712d`, none touching the D5 paths) deployed the website. No website project setting was changed in Batch 2 |
| 5 | Create the `nityagati-admin` Pages project with section 3's settings | Yes | First build succeeds; Linux build log shows `npm ci` and `vite build`. From here on, `nityagati-admin.pages.dev` and its deployment URLs are public (section 5). **Done** (night of 8–9 December 2026, project owner): settings as in section 3, read back. The first build, of `ac0712d`, succeeded; its log shows Node.js 22, the dependency install, TypeScript compilation, the Vite build and the asset upload. The served files are byte-identical to the verified local build (section 4). Build watch paths set to `apps/admin/*` afterwards (section 3) |
| 6 | Check `https://nityagati-admin.pages.dev` | Yes | Headers present (section 4), deep link loads, sign-in page renders. Sign-in is expected to fail (CORS). **Not performed as written:** the step 7a redirect was in place before these checks, so `nityagati-admin.pages.dev` no longer serves the Console and its own headers were not checked. The same checks were done on `admin.nityagati.com` (section 4, production check): headers present, deep link 200; the sign-in page rendered and a sign-in attempt failed with the network-failure message, as expected before G3. The browser check after the Web Analytics rule passed for the static frontend on 2026-12-09: no Web Analytics request and no visible CSP or console errors (section 4). API communication and staff sign-in were verified in the smoke test (step 10) on 2026-12-09, after G3 was applied the same day |
| 7 | Add the custom domain `admin.nityagati.com` in the Pages project; let Pages create the DNS record. Check the zone features (section 5) for this hostname | Yes | Certificate active. From here on the sign-in page is publicly reachable (no Access, D10), but nobody can sign in until step 9: production CORS does not allow this origin yet. **Done** (night of 8–9 December 2026, project owner): domain active with its certificate, DNS resolves to Cloudflare, HTTPS 200 with exactly one HSTS header. Zone features recorded in section 5; Web Analytics turned off for this hostname by a Configuration Rule. Not checked in the dashboard: Bot Fight Mode / JavaScript Detections, Email Address Obfuscation |
| 7a | Redirect `nityagati-admin.pages.dev` to `https://admin.nityagati.com` with a Bulk Redirect (section 5, `pages.dev` hostnames). This is Cloudflare's documented method; Pages has no setting that disables `pages.dev` | Yes (Cloudflare account setting) | `https://nityagati-admin.pages.dev/` and a deep link redirect (301) to the same path on `https://admin.nityagati.com`. Record whether a `<hash>.nityagati-admin.pages.dev` deployment URL is redirected too; do not describe `pages.dev` as disabled. **Done** (night of 8–9 December 2026, project owner): `/` and `/organizations?page=1` redirect (301) to the same path and query; the deployment URL `eddaed3e.nityagati-admin.pages.dev` redirects (301) too (section 5) |
| 8 | **Go-live security requirements G1 and G2** (section 5): the project owner confirms the staff password (G1; if it cannot be confirmed, create the replacement account now and deactivate the old one after step 9); apply login rate limiting (G2). Each change needs its own approval | Yes (VPS or backend for G2) | G1: **satisfied** by owner confirmation (2026-12-07), recorded in section 5 and status.md (never the password). G2: requests above the limit are rejected (HTTP 429), a normal sign-in still works (FactoryFlow360 `docs/ops/nginx.md` §7.7). **G2 applied 2026-12-08**: rejection above the limit verified in production (section 5). Normal sign-in after the limit: a FactoryFlow360 production Android app sign-in succeeded and opened the home screen, **confirmed by the project owner** (2026-12-08). A valid Platform Staff sign-in is possible only after step 9 and is checked in smoke test items 5 and 6. **Do not continue to step 9 until both are verified.** State on 2026-12-08: both are met. G1 is met by owner confirmation. G2 is met by the production rate-limit results and the owner-confirmed Android sign-in. The nginx log evidence for that sign-in remains unverified; this step does not require it. Step 9 (G3) is still pending and needs its own approval |
| 9 | Backend CORS (**G3**): append exactly `https://admin.nityagati.com` to `CORS_ALLOWED_ORIGINS` (keep existing entries, no trailing slash, no `pages.dev` origin, no wildcard) and check `CORS_ALLOW_ORIGIN_REGEX` (section 5). As read in step 3 (2026-12-08) both are empty, so the change is `CORS_ALLOWED_ORIGINS=https://admin.nityagati.com` with `CORS_ALLOW_ORIGIN_REGEX=` left empty. Then recreate the backend container from the **existing image** with the FactoryFlow360 documented command (`sudo docker compose --env-file docker-compose.prod.env up -d`, which recreates only containers whose configuration changed). A restart alone does not reload environment variables. The recreation interrupts the API briefly, the Android apps included. **This is go-live:** the Console can sign in from a browser from here on | Yes | Preflight checks below; Android apps still work. If G1 needed a replacement account, sign in with it and deactivate the old account now. **Done** 2026-12-09 (project owner; section 5, G3; FactoryFlow360 `docs/backend/production_deployment.md` §49): env file backed up to `/root/cors-g3-backup-20261209-070152/`, then `CORS_ALLOWED_ORIGINS=https://admin.nityagati.com` with `CORS_ALLOW_ORIGIN_REGEX=` left empty. The backend was recreated with the narrower `docker compose --env-file docker-compose.prod.env up -d --no-deps --no-build backend` from the approved G3 plan, not the `up -d` written above; the image is unchanged and the database was not recreated. The three preflight checks below passed, as did the further checks listed in section 5; the Android sign-in succeeded (confirmed by the project owner, server-side status unverified). G1 needed no replacement account. Sign-in from a browser was verified in step 10 (2026-12-09) |
| 10 | Production smoke test (section 8) | Yes | All checks pass. **Done** 2026-12-09 (project owner) for the agreed scope: pre-checks A1–A3, items 1–10 all passed, no writes through the Console (D8). The optional browser check of the G2 rate-limit message was **skipped** (finding 35 stays open). Results, qualifications and what was not covered: section 8, *Results* |
| 11 | Record evidence in status.md (G1–G3, step 7a result); tag the web release | No | **Done** 2026-12-09. Recorded: G1 and G2 (earlier commits), the Batch 2 results including step 7a (`75f7430`), the watch-path result of the `75f7430` push, G3 (step 9; FactoryFlow360 `fd896cb` and this repository), and the smoke test (step 10, 2026-12-09). Release tag: annotated, unsigned tag `admin-v1.0.0` (tag object `1747bc05c58d08b16467cda1407f8231c2df8590`), pointing to commit `fb54d6b167184a1763de233308ff2ed631f8c96b`, pushed to `origin` on 2026-12-09 and checked there with `git ls-remote`. It marks the release milestone at the documentation commit `fb54d6b`. **The deployed build is still `ac0712d`**: no new application deployment took place, and `apps/admin` is unchanged between them. After the tag push, the latest deployments were still `ac0712d` (`nityagati-admin`) and `1f40eaf` (`nityagati-web`) (Cloudflare dashboard, project owner) |

CORS preflight checks after step 9:

```bash
# Allowed: expect 200 and "access-control-allow-origin: https://admin.nityagati.com"
curl -si -X OPTIONS https://api.nityagati.com/platform-admin/auth/login \
  -H "Origin: https://admin.nityagati.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type"

# Refused: expect 400 "Disallowed CORS origin" and no allow-origin header
curl -si -X OPTIONS https://api.nityagati.com/platform-admin/auth/login \
  -H "Origin: https://example.com" \
  -H "Access-Control-Request-Method: POST"

# Refused (G3): the pages.dev address is not an allowed origin
curl -si -X OPTIONS https://api.nityagati.com/platform-admin/auth/login \
  -H "Origin: https://nityagati-admin.pages.dev" \
  -H "Access-Control-Request-Method: POST"
```

## 8. Production smoke test

Use one existing, active Platform Staff account. Never paste passwords into tickets, chat or screenshots.

| # | Check | Expected |
|---|---|---|
| 1 | Open `https://admin.nityagati.com`, then `https://nityagati-admin.pages.dev` and one deployment URL | `admin.nityagati.com` shows the Console sign-in page over a valid certificate (no Access, D10). `nityagati-admin.pages.dev` redirects to `admin.nityagati.com` (step 7a); a deployment URL either redirects too or shows the sign-in page, where signing in fails (CORS, G3) |
| 2 | Response headers on `/` and `/assets/*` | As in section 4, with **exactly one** `Strict-Transport-Security` header |
| 3 | DevTools console on load and during the whole test | No CSP violations, no errors. A blocked `static.cloudflareinsights.com`, `ajax.cloudflare.com` or inline `/cdn-cgi/challenge-platform/` script means a zone feature is on (section 5): switch the feature off, do not loosen the CSP |
| 4 | Open a deep link directly (`/organizations?page=1`) after signing in | Page loads (SPA fallback) |
| 5 | Wrong password | Inline "Invalid email or password", no session-expiry message |
| 6 | Correct sign-in | Overview with real totals; `/auth/me` 200 |
| 7 | Organizations, organization details, users, Platform Staff, Audit Logs | Real data; no errors |
| 8 | **Timezone verification without writes** (decided 2026-12-04; method D8): before the test, read the `created_at` of the `PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED` event written during the database role cutover on 3 December 2026 (FactoryFlow360 `docs/backend/production_deployment.md` §48) with a read-only query. Then find that event in Audit Logs | The time shown on hover (UTC) equals the stored `created_at`; the displayed time is the same instant in the viewer's timezone. If they differ, record the difference and stop. Do not change `VITE_SERVER_TIMESTAMPS` before finding the cause: a production session reports `TimeZone` = `Etc/UTC`, but per-role or per-database settings are not recorded |
| 9 | Sign out | Back to sign-in; token removed from `sessionStorage` |
| 10 | Website and mobile apps | `https://nityagati.com` unchanged; one Android sign-in still works |

The smoke test makes **no writes through the Console** (D8, decided 2026-12-04): no status changes, no new
staff accounts, no organizations. Console writes would be permanent, because the Console cannot delete
organizations or staff, and production has no test account (section 1). Staff sign-in writes nothing to the
database. Item 10's Android sign-in updates that user's `last_login`, as every customer sign-in does.

### Results (2026-12-09)

Run by the project owner on 2026-12-09 with the existing active Platform Staff account, following the approved
plan: pre-checks A1–A3, then items 1–10 above. The optional browser check of the G2 rate-limit message (plan part
D) was **skipped**. Results are as reported by the project owner. No passwords, tokens or personal data were
recorded.

Pre-checks:

| Check | Result |
|---|---|
| A1. Public API requests | Preflight `OPTIONS /platform-admin/auth/login` from `https://admin.nityagati.com`: `200` with exactly that allowed origin. `GET /health`: `200`. `GET /health/db`: `{"success":true,"database":"connected"}` |
| A2. Console deployment (Cloudflare dashboard) | The latest successful production deployment of `nityagati-admin` is still `ac0712d`. The documentation-only push of `a136d8f` shows "No deployment available" |
| A3. The 3 December 2026 audit event (read-only query on production) | Event `PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED`, target ID `c31ad3da…`, stored `created_at` `2026-12-03 18:06:23.557756` (UTC) |

Smoke test items:

| # | Result |
|---|---|
| 1 | **Passed.** `https://admin.nityagati.com` loaded. `https://nityagati-admin.pages.dev/` and the deployment URL `https://eddaed3e.nityagati-admin.pages.dev/` both redirected to `admin.nityagati.com` |
| 2 | **Passed.** CSP, HSTS (exactly one header), COOP, CORP, Permissions-Policy, Referrer-Policy, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and `X-Robots-Tag` present |
| 3 | **Passed.** 0 `cloudflareinsights` requests. No red errors in the browser console and no visible CSP or CORS errors |
| 4 | **Passed.** After signing in, opening `/organizations?page=1` directly loaded the page without a redirect to sign-in |
| 5 | **Passed.** Wrong password: "Invalid email or password"; the sign-in request returned `401` |
| 6 | **Passed.** Correct sign-in: the Overview loaded; `/platform-admin/auth/me` returned `200` |
| 7 | **Passed.** Organizations, organization details, organization users, Platform Staff, Audit Logs, the details of the 3 December 2026 event and My Account all loaded |
| 8 | **Passed.** The Console showed the event at `2026-12-03 18:06:23` UTC and `2026-12-03 23:36:23` IST, the same instant as the stored `created_at` (A3). `VITE_SERVER_TIMESTAMPS` stays unset (`utc`) |
| 9 | **Passed.** Sign-out returned to the sign-in page. The `sessionStorage` key `nityagati_admin_platform_staff_token` was removed. Opening Organizations directly afterwards redirected to `/login` |
| 10 | **Passed, with a qualification.** `https://nityagati.com` loaded; its browser console showed one non-blocking CSS preload warning and no red errors. An existing FactoryFlow360 production Android account signed in and the Home screen opened, **confirmed by the project owner on the device**; the matching server-side access-log entry was **not verified** |

No create, edit, activate, deactivate or other write operation was performed through the Console (D8).

**Skipped:** the browser check of the G2 429 message (plan part D). Finding 35 stays open (section 10).

**Not covered, so not verified in production:** Console writes (creating organizations or staff, the one-time
password, activate and deactivate, staff self-protection; D8); session expiry after 60 minutes and its handling;
redirect-back after signing in; the temporary-failure handling (network or 5xx); the tablet and phone layouts, the
not-found page and the error boundary; deployment URLs other than `eddaed3e`; the server-side record of the Android
sign-in. **Not recorded:** whether the pages' data matched the database; a network check that only `GET` and
`OPTIONS` requests reached the API; Organizations search and pagination; which Audit Logs filter, if any, was
selected.

Unchanged by the smoke test: G2 limits sign-in attempts per client IP only; application-level per-account limiting
remains deferred (FactoryFlow360 `AUTH_AUDIT.md` M2 stays open); account lockout remains out of scope; neither G2
nor G3 is complete brute-force protection; D9 remains in force. The smoke test did not authorize the web release
tag; it was approved separately and created as `admin-v1.0.0` (step 11).

## 9. Rollback

| Problem | Action |
|---|---|
| Bad Console build | Pages → Deployments → roll back to the previous deployment (or retry after a fix) |
| Console must be taken offline | Remove the custom domain from the Pages project (and its DNS record if Pages does not), and remove `https://admin.nityagati.com` from `CORS_ALLOWED_ORIGINS`. Backend authorization keeps protecting the API either way. (Once Access exists, denying all in its policy also works) |
| CORS change causes problems | Restore the previous `CORS_ALLOWED_ORIGINS` value and recreate the backend container the same way. Native apps send no `Origin` header and are unaffected either way. For the G3 change of 2026-12-09: restore the backup in `/root/cors-g3-backup-20261209-070152/`, or set the one line back if the file has changed since, then recreate only the backend from the existing image (FactoryFlow360 `docs/backend/production_deployment.md` §49, *Rollback*) |
| Website affected by the push | Roll back the website project's deployment in Pages; investigate before the next push |
| Wrong times shown | Set or unset `VITE_SERVER_TIMESTAMPS` in the Pages project and redeploy (no code change) |

## 10. Risks

- **Website deploys on push.** Without the D5 watch paths, every push to `develop` is a website production
  deploy. D5 was applied in step 3a (confirmed by the project owner). The first push after D5 (`dfbff9c`)
  produced no observed GitHub check run or commit status during 6½ minutes of polling. The website's
  Deployments list, checked in Batch 2 (night of 8–9 December 2026), still shows `1f40eaf` as the latest
  deployment, so no push since `1f40eaf` has deployed the website. The documentation-only push of `75f7430`
  (2026-12-09) was observed directly: the website project lists it with "No deployment available", and its latest
  successful deployment is still `1f40eaf` (Cloudflare dashboard, project owner). Keep pushing as its own step and
  check the website.
- **Website project settings** are recorded in section 1. The source of its Node.js version is not yet
  verified. Creating the second project must not edit the website project. The only website change is the
  build watch paths (D5, step 3a).
- **Watch-path base directory.** Cloudflare's documentation does not state whether watch paths are relative to
  the repository root or to the project's root directory; its examples are repository-relative, which D5
  assumes. If that assumption were wrong, `apps/website/*` would never match and website changes would stop
  deploying without an error. The first push after step 3a that changes `apps/website/` must produce a website
  deployment. If it does not, deploy manually and revisit the watch paths. The same assumption applies to the
  Console's `apps/admin/*` (set during Batch 2). Observed so far, for both projects: the documentation-only push
  of `75f7430` (2026-12-09) created no deployment ("No deployment available" in both deployment lists). That
  confirms that this documentation-only push (1 commit, 5 files) did not build. Cloudflare still builds any push
  with 20 or more commits, 3000 or more changed files, or no file changes, whatever the watch paths say. It does
  not confirm the base-directory assumption: a pattern that never matched would give the same result. Only a
  push that changes `apps/admin/` (or `apps/website/`) shows that; the first such push must create a deployment
  in that project.
- **Web Analytics on the Console depends on one Configuration Rule.** Zone-wide automatic Web Analytics stays on
  for the website; only the rule `Console: no Web Analytics` keeps its beacon off `admin.nityagati.com`. If the
  rule is disabled, deleted or its expression changed, the beacon returns. The CSP still blocks it (nothing is
  sent), but every page load logs a CSP violation. Do not loosen the CSP for it. Fallback if the rule ever stops
  working: `Cache-Control: public, no-transform` on the HTML in `_headers`, which Cloudflare documents as
  preventing the injection (a Console change, with its own review).
- **Backend container recreation** interrupts the API for a few seconds and touches the production
  environment file. Use the existing image; do not rebuild.
- **Owner passwords created through the Console are 6 digits** with no forced change (finding 14). Real
  organization provisioning is prohibited until this is fixed (D9, decided 2026-12-04).
- **Staff login rate limiting is per client IP only** (finding 12). The staff sign-in endpoint is reachable from
  the internet, with or without Access, because `api.nityagati.com` is not behind Cloudflare. G2 was applied to
  production nginx on 2026-12-08 (section 5). It limits attempts per client IP only: attempts spread across many
  addresses are not limited, users behind one shared mobile-carrier address or Wi-Fi share one allowance (so
  legitimate customer sign-ins can be throttled), and it is not complete brute-force protection. Per-account
  limiting remains deferred and account lockout out of scope.
- **CORS on the G2 rate-limit response** (finding 35; **decided** 2026-12-08). Without CORS headers, the browser
  blocks the nginx-generated 429, and the Console shows its network-failure message instead of "Too many sign-in
  attempts". Decided by the project owner in the G2 readiness review: the proposed G2 configuration includes exact-origin CORS on the
  429 (FactoryFlow360 `docs/ops/nginx.md` §7.3). It adds `Access-Control-Allow-Origin: https://admin.nityagati.com`
  and `Vary: Origin` only for that exact origin, never echoes the request's origin, and sends no credentials
  header (the Console uses Bearer tokens, not cookies). Rehearsed locally on 2026-12-08: headless Chrome at that
  origin read the 429 message, and other origins and requests without an origin got no CORS header (`nginx.md`
  §7.5). **Applied** with G2 on 2026-12-08: in production the 429 carried `Access-Control-Allow-Origin:
  https://admin.nityagati.com` and `Vary: Origin` (response headers, `nginx.md` §7.8). Not yet seen in a browser:
  that became possible when G3 was applied on 2026-12-09, but the smoke test of 2026-12-09 skipped this optional
  check, so finding 35 stays open. The Android apps are not affected.
- **Staff password strength rests on owner confirmation** (finding 28). G1 is satisfied by owner confirmation
  (2026-12-07); the system cannot verify strength or uniqueness, and `create_platform_staff.py` still accepts any
  non-empty password for new accounts.
- **No Cloudflare Access** (D10). The sign-in page and every `pages.dev` URL are public. Security rests on G1–G3
  and backend authorization until Access is added (section 5, residual risks).
- **Production timezone:** a production PostgreSQL session reports `TimeZone` = `Etc/UTC` (verified
  2026-12-04), which supports the application's UTC assumption. Per-role or per-database settings are not
  recorded. The Console's timestamp display was verified in smoke test item 8 (2026-12-09): it matched the stored
  time of the 3 December 2026 event.
- **Public `pages.dev` URLs.** From step 5, `nityagati-admin.pages.dev` and its deployment URLs serve the same
  static files as the custom domain. Pages cannot disable them. Step 7a redirects the main one, and in Batch 2 it
  also redirected the one deployment URL checked (`eddaed3e`); Cloudflare does not document this, so recheck it
  after later deployments. Any that are not redirected cannot sign in, because CORS allows only
  `https://admin.nityagati.com` (G3, applied 2026-12-09; a preflight from `https://nityagati-admin.pages.dev` was
  refused), and they carry `noindex`.

## Decisions

| # | Decision | State |
|---|---|---|
| — | Cloudflare Access required for `admin.nityagati.com` | **Decided** 2026-12-04; **superseded** 2026-12-04 by D10 (Access deferred) |
| — | Cloudflare Access also required for `nityagati-admin.pages.dev` and every `*.nityagati-admin.pages.dev` deployment or preview URL | **Decided** 2026-12-04; **superseded** 2026-12-04 by D10 (Access deferred) |
| — | Official Console hostname: `admin.nityagati.com` | **Decided** 2026-12-04 |
| D10 | Initial deployment without Cloudflare Access | **Decided** 2026-12-04. Zero Trust Free activation needs payment-card details (about 10 days). The initial deployment relies on Platform Staff authentication, backend authorization, login rate limiting (G2) and restricted production CORS (G3), plus a strong staff password (G1). Backend authorization is mandatory regardless of hostname. Access is **deferred, not rejected**: when payment-card access is available, revisit Zero Trust Free and add Access as an additional layer (section 5) |
| — | Go-live security requirements G1–G3 (security audit, 2026-12-04) | **Decided** 2026-12-04: required before go-live (steps 8 and 9). G1 **satisfied** by owner confirmation (2026-12-07). G2 **applied and production-verified** 2026-12-08 (section 5; the normal Android sign-in after the limit confirmed by the project owner, server-side status unverified). G3 **applied and production-verified** 2026-12-09 (section 5; sign-in from a browser verified in the smoke test the same day, section 8) |
| — | G2 design: nginx `limit_req` per client IP on both login endpoints (staff 6/minute, burst 5; customer 30/minute, burst 30; `POST` only; 429 with JSON `detail` and `Retry-After`; no account lockout; no backend change) | **Approved for preparation** 2026-12-07. Rehearsed locally 2026-12-08. CORS on the 429 for the Console: **decided** 2026-12-08 by the project owner, exact origin `https://admin.nityagati.com` only (FactoryFlow360 `docs/ops/nginx.md` §7.3). **Applied** to production and verified 2026-12-08, CORS on the 429 included (`nginx.md` §7.8) |
| — | `nityagati-admin.pages.dev` and its deployment URLs are not official addresses | **Decided** 2026-12-04. Pages has no setting to disable them; Cloudflare's documented method, a Bulk Redirect to `admin.nityagati.com`, is step 7a. **Applied** (night of 8–9 December 2026); the one deployment URL checked is redirected too |
| — | Web Analytics off for `admin.nityagati.com` only, with a zone Configuration Rule (*Disable Real User Monitoring*); the zone's automatic Web Analytics stays on for the website; CSP unchanged | **Decided and applied** by the project owner during Batch 2 (night of 8–9 December 2026), because Web Analytics hostname rules need Pro or higher (section 5, zone features) |
| — | Production timezone verified during the production smoke test | **Decided** 2026-12-04 (method: D8). **Done** 2026-12-09: the displayed time matched the database (section 8, item 8) |
| — | Website npm audit handled as a separate task | **Decided** 2026-12-04 |
| D3 | Production branch and preview deployments for `nityagati-admin` | **Decided** 2026-12-04: production branch `develop`, automatic production deployments enabled, preview deployments None. Root directory `apps/admin`, build command `npm ci && npm run build`, output `dist`, Node.js 22 (section 3) |
| D5 | Website build watch paths | **Decided** 2026-12-04: include `apps/website/*`, `package.json`, `.npmrc`, `.nvmrc`, `.node-version`; no exclude paths. **Applied** 2026-12-04 in step 3a, before the push (confirmed by the project owner) |
| D6 | Zone-level HSTS | **Decided** 2026-12-04: keep it off. The Console sends host-only HSTS from `_headers` |
| D8 | What the production smoke test may write | **Decided** 2026-12-04: nothing through the Console. The timezone is verified against the existing 3 December 2026 audit event (section 8, item 8). Followed in the smoke test of 2026-12-09: no write operation was performed through the Console |
| D9 | Real organization provisioning before the owner-password fix | **Decided** 2026-12-04: prohibited until owner-password security (finding 14) is fixed. Remains in force under D10 |
