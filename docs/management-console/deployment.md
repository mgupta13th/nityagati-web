# Management Console — deployment

How `apps/admin` is to be deployed to `https://admin.nityagati.com`. Nothing here has been carried out in
production. The Console is **not deployed** ([status](../project/status.md)).

Labels: **Verified** = checked in code, configuration, documentation or a local run (dated).
**Assumption** = believed but not checked. **Decision pending** = needs approval before the step that uses it.

## 1. Target architecture

```text
Browser ──HTTPS──> admin.nityagati.com  (Cloudflare Access → Cloudflare Pages project "nityagati-admin")
   │                                     static files from apps/admin/dist, headers from dist/_headers
   └──HTTPS (Bearer token, CORS)──> api.nityagati.com  (Nginx → FactoryFlow360 backend container)
```

- The Console is a static single-page app. It has no server code and no secrets. Every `VITE_*` value is public.
- It runs as a **second Cloudflare Pages project** connected to the same GitHub repository as the website,
  with its own root directory. The website project changes in one place only: its build watch paths, in
  step 3a (D5).
- **Cloudflare Access is required** in front of `admin.nityagati.com` and in front of the project's `pages.dev`
  hostnames: `nityagati-admin.pages.dev` and every `*.nityagati-admin.pages.dev` deployment or preview URL
  (both decided 2026-12-04). Only Nityagati staff can reach the sign-in page. Access is defence in depth: the
  backend still authenticates every request.
- The backend must allow the Console origin through CORS. That is a production backend configuration change.

### Facts this relies on

| Fact | Status |
|---|---|
| The website deploys from this repository through Cloudflare Pages Git integration; every push to `develop` deploys it | Verified ([AGENTS.md](../../AGENTS.md), status.md) |
| The website's Pages project is `nityagati-web`: root directory **`apps/website`**, build command **`npm run build`**, output directory **`out`**, build system **V3**, production branch **`develop`**, automatic production deployments **enabled**, build watch paths **`*`** (every push to `develop` builds and deploys the website; the D5 change is approved but **not yet applied**). Preview deployments are public by default; their restriction is **not enabled**. **No** environment variables are shown in the dashboard. Its build log shows Node.js **22.23.4** and npm **10.9.9** | **Verified** 2026-12-04: Cloudflare dashboard screenshots shared by the project owner. Project name also in the GitHub check run on `1f40eaf` |
| Whether the website's Node.js 22.23.4 comes from an explicit `NODE_VERSION` setting or the build-image default | **Not yet verified** |
| `nityagati.com` is a Cloudflare zone | **Verified** 2026-12-04: its nameservers are `dante.ns.cloudflare.com` and `destiny.ns.cloudflare.com` (public DNS) |
| `admin.nityagati.com` has no DNS record | **Verified** 2026-12-04: NXDOMAIN (public DNS) |
| `api.nityagati.com` is not proxied by Cloudflare: it resolves to the VPS and is served by nginx, so zone features (including zone HSTS) do not apply to it | **Verified** 2026-12-04 (public DNS, response headers) |
| Zone-level HSTS is **off** | **Verified** 2026-12-04: Cloudflare dashboard (project owner). `https://nityagati.com/` and `https://www.nityagati.com/` send no `Strict-Transport-Security` header (public request) |
| Cloudflare Zero Trust: the Free plan is available on the account but **not activated** | **Verified** 2026-12-04: Cloudflare dashboard (project owner). Cloudflare's plan page lists Free at $0 for up to 50 users (read 2026-12-04) |
| A project's `pages.dev` hostname and its per-deployment URLs (`<hash>.<project>.pages.dev`, production deployments included) are public unless protected | **Verified** 2026-12-04 on the website project: `nityagati-web.pages.dev` and `15f18162.nityagati-web.pages.dev` (the production deployment of `1f40eaf`) both return 200 without authentication |
| One repository can feed up to 5 Pages projects with different root directories; every push builds every connected project unless build watch paths say otherwise | Verified (Cloudflare Pages docs, *Monorepos*, *Build watch paths*, read 2026-12-04) |
| Without a top-level `404.html`, Pages serves `index.html` for unknown paths (SPA fallback). `dist/` has no `404.html` | Verified (docs, *Serving Pages*; local `wrangler pages dev`, 2026-12-04) |
| `_headers` in the output directory applies to static responses, max 100 rules | Verified (docs, *Headers*; local run) |
| Preview deployments are public by default and carry `X-Robots-Tag: noindex` | Verified (docs, *Preview deployments*) |
| Custom domains must be added in the Pages project first; a hand-made CNAME first gives a 522 | Verified (docs, *Custom domains*) |
| A custom domain **cannot be added while a Cloudflare Access policy is already enabled on that domain**; the Access application is created after the domain | Verified (docs, Pages *Known issues*, read 2026-12-04) |
| Access must let `/.well-known/acme-challenge/*` through, or the custom domain's certificate cannot be validated or renewed | Verified (same page) |
| `_headers` applies to Pages static responses only. Responses Cloudflare generates at the edge (Access login and redirects, challenge pages) are not covered | Verified for static responses (docs, *Headers*); other responses are not mentioned there |
| Zone-wide HSTS is applied per hostname. What happens when the application already sends its own HSTS header is not documented | Verified / **unknown** (docs, *HTTP Strict Transport Security*). Not relevant while zone HSTS stays off (D6). Checked in steps 6, 8 and smoke test item 2 |
| `NODE_VERSION` pins the Node.js version. The website's V3 build uses Node.js 22.23.4 and npm 10.9.9, the same versions as the local Linux verification build (section 6) | Pinning: verified (docs, *Build image*). Website versions: verified (build log, 2026-12-04). Whether 22.23.4 comes from an explicit `NODE_VERSION` setting or the build-image default: **not yet verified** |
| A production PostgreSQL session reports `TimeZone` = `Etc/UTC`. This supports the application's assumption that timestamps are UTC; it does not by itself prove what the backend's own sessions store. The Console's timestamp display remains to be verified against the existing audit event (smoke test item 8) | **Verified** 2026-12-04: read-only query on production (project owner). Per-role or per-database timezone settings: not recorded |
| Production has **one active** Platform Staff account. No test account was identified | **Verified** 2026-12-04: read-only query on production (project owner). No email addresses or other personal data were recorded |

## 2. Prerequisites

All of these must be true before step 4 of the procedure (the push).

1. The Console changes are reviewed and committed on `develop` (lockfile security update, `_headers`, Zod
   `jitless`, this document).
2. Local verification passed on the commit to deploy: `npm ci`, `npm run typecheck`, `npm test`,
   `npm run build`, the headless browser suite, and the local header check (section 6).
3. A clean Linux build matches the Windows build (done 2026-12-04, section 6).
4. Approvals for every production step (Cloudflare, DNS, Access, VPS, push).
5. The website's build watch paths approved in D5 are applied and verified (step 3a).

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
| Environment variable `VITE_SERVER_TIMESTAMPS` | Not set (`utc`) unless the smoke test shows otherwise (section 8) | `.env.production` does not set it |
| Build watch paths | Include `apps/admin/*` | Website-only pushes do not rebuild the Console |
| Preview deployments | **None** (Branch control: "None"; D3, decided 2026-12-04) | Previews would be public builds that talk to the production API; CORS would block them, but they need not exist |

`VITE_API_BASE_URL` comes from the committed `apps/admin/.env.production` (`https://api.nityagati.com`). An
environment variable of the same name set in Pages would override it. If it is ever changed, `connect-src` in
`public/_headers` must change with it.

No secrets are configured in Pages. The build needs none.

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

### Local header check for future changes

Any change to `_headers`, Mantine, or code that loads resources must repeat this:

```bash
cd apps/admin && npm run build
npx wrangler@4 pages dev dist --ip 127.0.0.1 --port 8788   # install wrangler outside the project
```

Then open `http://127.0.0.1:8788/login` in a browser with DevTools open, block `api.nityagati.com`
(DevTools → Network request blocking), and check the console for "Refused to …" CSP messages. Never sign in
from a local build against production.

## 5. Cloudflare Access (required)

Zero Trust is not yet activated on the account (verified 2026-12-04). Activating the Free plan is the first part
of step 8.

### Custom domain `admin.nityagati.com`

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

Verify during setup, before the custom domain is opened to staff:

- after signing in through Access, the browser holds a `CF_Authorization` cookie for `admin.nityagati.com`
  marked **HttpOnly** and **SameSite=Lax** (DevTools → Application → Cookies), and `document.cookie` in the
  console does not show it;
- `https://admin.nityagati.com/.well-known/acme-challenge/test` reaches Pages without an Access login (any
  Pages response is fine, the path only needs to be reachable), while `https://admin.nityagati.com/` and
  `https://admin.nityagati.com/.well-known/other` show the Access login;
- the certificate for `admin.nityagati.com` is active in the Pages project.

### `pages.dev` hostnames

Required (decided 2026-12-04): `nityagati-admin.pages.dev` and every `*.nityagati-admin.pages.dev` URL.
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

Notes:

- Access protects the Console's static files. API calls go to `api.nityagati.com`, which is not behind Access.
  The Console sends no cookies (CORS `allow_credentials=False`), so Access does not interfere with the API.
- The project's `pages.dev` hostnames are **not** covered by the Access application on the custom domain.
  They serve the same files, and the backend will not allow their origin, so the Console cannot sign in from
  there. They are protected separately, as described in [`pages.dev` hostnames](#pagesdev-hostnames)
  (required, decided 2026-12-04).
- Access is not a substitute for backend authentication, rate limiting (status finding 12) or the owner
  password policy (finding 14).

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
| 3 | Read the current `CORS_ALLOWED_ORIGINS` value on the VPS (`docker-compose.prod.env`) without printing other values | Read only | Value recorded |
| 3a | Website Pages project → Settings → Build → Build watch paths: set the include paths approved in D5 (`apps/website/*`, `package.json`, `.npmrc`, `.nvmrc`, `.node-version`), exclude paths empty. Change nothing else on the website project. **Must be done and verified before step 4** | Yes (website project setting) | The setting reads back exactly those five include paths and no exclude paths. Screenshots before and after show no other setting changed |
| 4 | Push `develop`. **Only after step 3a is verified.** Cloudflare ignores watch paths for a push with 20 or more commits or 3000 or more changed files (docs, *Build watch paths*, read 2026-12-04); keep the push below both | Yes | The push changes nothing under `apps/website/` or the root build files, so: no new website deployment and no Cloudflare Pages check on the pushed commit; `https://nityagati.com` and its pages unchanged. If a website build starts anyway, let it finish, check the site, and stop before step 5 |
| 5 | Create the `nityagati-admin` Pages project with section 3's settings | Yes | First build succeeds; Linux build log shows `npm ci` and `vite build`. From here until step 8, `nityagati-admin.pages.dev` and its deployment URLs are public |
| 6 | Check `https://nityagati-admin.pages.dev` | Yes | Headers present (section 4), deep link loads, sign-in page renders. Sign-in is expected to fail (CORS) |
| 7 | Add the custom domain `admin.nityagati.com` in the Pages project; let Pages create the DNS record. Check the zone features (section 5) for this hostname | Yes | Certificate active. Until step 8 the sign-in page is publicly reachable, but nobody can sign in: production CORS does not allow this origin until step 9 |
| 8 | **Immediately**: activate the Zero Trust Free plan; create the Cloudflare Access application for `admin.nityagati.com` (section 5), including the `/.well-known/acme-challenge/*` bypass and the cookie settings; **then** protect the `pages.dev` hostnames (section 5). Cloudflare does not allow adding a custom domain that already has an Access policy, so Access comes after step 7 | Yes | The checks in section 5 pass for the custom domain and both `pages.dev` URL forms; Access login appears before the Console; exactly one HSTS header |
| 9 | Backend CORS: append `https://admin.nityagati.com` to `CORS_ALLOWED_ORIGINS` (keep existing entries, no trailing slash), then recreate the backend container from the **existing image** with the FactoryFlow360 documented command (`sudo docker compose --env-file docker-compose.prod.env up -d`, which recreates only containers whose configuration changed). A restart alone does not reload environment variables | Yes | Preflight checks below; Android apps still work |
| 10 | Production smoke test (section 8) | Yes | All checks pass |
| 11 | Record evidence in status.md; tag the web release | No | — |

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
```

## 8. Production smoke test

Use one existing, active Platform Staff account. Never paste passwords into tickets, chat or screenshots.

| # | Check | Expected |
|---|---|---|
| 1 | Open `https://admin.nityagati.com`, then `https://nityagati-admin.pages.dev` and one deployment URL | Cloudflare Access login first on all three, then the Console sign-in page over a valid certificate |
| 2 | Response headers on `/` and `/assets/*` | As in section 4, with **exactly one** `Strict-Transport-Security` header. The `CF_Authorization` cookie is HttpOnly and SameSite=Lax |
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

## 9. Rollback

| Problem | Action |
|---|---|
| Bad Console build | Pages → Deployments → roll back to the previous deployment (or retry after a fix) |
| Console must be taken offline | Remove the custom domain from the Pages project (and its DNS record if Pages does not), or deny all in the Access policy |
| CORS change causes problems | Restore the previous `CORS_ALLOWED_ORIGINS` value and recreate the backend container the same way. Native apps send no `Origin` header and are unaffected either way |
| Website affected by the push | Roll back the website project's deployment in Pages; investigate before the next push |
| Wrong times shown | Set or unset `VITE_SERVER_TIMESTAMPS` in the Pages project and redeploy (no code change) |

## 10. Risks

- **Until D5 is applied, a push to `develop` is a website production deploy** (watch paths `*`). Apply and
  verify D5 in step 3a, then push as its own step and check the website.
- **Website project settings** are recorded in section 1. The source of its Node.js version is not yet
  verified. Creating the second project must not edit the website project. The only website change is the
  build watch paths (D5, decided 2026-12-04, not yet applied; step 3a).
- **Watch-path base directory.** Cloudflare's documentation does not state whether watch paths are relative to
  the repository root or to the project's root directory; its examples are repository-relative, which D5
  assumes. If that assumption were wrong, `apps/website/*` would never match and website changes would stop
  deploying without an error. The first push after step 3a that changes `apps/website/` must produce a website
  deployment. If it does not, deploy manually and revisit the watch paths.
- **Backend container recreation** interrupts the API for a few seconds and touches the production
  environment file. Use the existing image; do not rebuild.
- **Owner passwords created through the Console are 6 digits** with no forced change (finding 14). Real
  organization provisioning is prohibited until this is fixed (D9, decided 2026-12-04).
- **No staff login rate limiting** (finding 12). Cloudflare Access reduces exposure of the sign-in page, not
  of the API.
- **Production timezone:** a production PostgreSQL session reports `TimeZone` = `Etc/UTC` (verified
  2026-12-04), which supports the application's UTC assumption. Per-role or per-database settings are not
  recorded. The Console's timestamp display remains to be verified in smoke test item 8.
- **Short windows without Access**, forced by Cloudflare's ordering: `nityagati-admin.pages.dev` and its
  deployment URLs from step 5 until step 8, and `admin.nityagati.com` between steps 7 and 8. They serve only
  the static sign-in page, which cannot sign in until the CORS change in step 9, and carry `noindex`. Keep the
  windows short.

## Decisions

| # | Decision | State |
|---|---|---|
| — | Cloudflare Access required for `admin.nityagati.com` | **Decided** 2026-12-04 |
| — | Cloudflare Access also required for `nityagati-admin.pages.dev` and every `*.nityagati-admin.pages.dev` deployment or preview URL | **Decided** 2026-12-04 |
| — | Production timezone verified during the production smoke test | **Decided** 2026-12-04 (method: D8) |
| — | Website npm audit handled as a separate task | **Decided** 2026-12-04 |
| D3 | Production branch and preview deployments for `nityagati-admin` | **Decided** 2026-12-04: production branch `develop`, automatic production deployments enabled, preview deployments None. Root directory `apps/admin`, build command `npm ci && npm run build`, output `dist`, Node.js 22 (section 3) |
| D5 | Website build watch paths | **Decided** 2026-12-04: include `apps/website/*`, `package.json`, `.npmrc`, `.nvmrc`, `.node-version`; no exclude paths. **Not yet applied:** the Cloudflare setting is still `*`. Apply and verify it in step 3a, before the push (step 4) |
| D6 | Zone-level HSTS | **Decided** 2026-12-04: keep it off. The Console sends host-only HSTS from `_headers` |
| D8 | What the production smoke test may write | **Decided** 2026-12-04: nothing through the Console. The timezone is verified against the existing 3 December 2026 audit event (section 8, item 8) |
| D9 | Real organization provisioning before the owner-password fix | **Decided** 2026-12-04: prohibited until owner-password security (finding 14) is fixed |
