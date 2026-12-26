# Project status — verified baseline

**Last verified:** features 2026-12-04 (production: read-only smoke test 2026-12-09); Batch 2 deployment items, G3 and the production smoke test 2026-12-09; the Web ERP push, first CI run and Cloudflare outcome 2026-12-26 (other rows carry their own dates). Re-verify anything older than the latest backend or web commit before relying on it.

## Summary

**Three separate tracks (2026-12-20).** Progress in one does not complete another.

| Track | Status | Authoritative record |
|---|---|---|
| Customer Web ERP (`app.nityagati.com`): **the primary product-development objective** | **Planned.** Development plan approved (WEB-007, 2026-12-25); the foundation (sprints F1, F2, F4 and F5) is built and **pushed** to `origin/develop` (2026-12-26, `16ab6fe..77dd310`); its first CI run passed; neither Cloudflare project deployed it (owner-reported); the shell's browser review waits for F3; no deployment authorized (O24 open) | [tracker](../roadmap/customer-web-erp-progress.md) |
| Bullet Bricks Flutter ERP: operational adoption | In use since 2026-12-20 as the primary system for new transactions; initial pilot completed, not a comprehensive certification | FactoryFlow360 `docs/audits/AUDIT_TRACKER.md` |
| O31 security release (`v3.17.0-shared-key-retirement`) | **Deployed** (owner-confirmed); **release closure open**: rollback readiness (a closure condition), remaining checks, and approvals B and C | FactoryFlow360 `docs/ops/o31_release_plan.md` §13–§14 |

The rest of this summary covers the Management Console.

The Management Console v1 has been rebuilt on Mantine (task M1): a responsive application shell, an Overview
dashboard, a My Account page, readable Audit Logs, and hardened session and error handling. A review
correction pass then protected one-time passwords from every way of leaving the page, added session-race
regression tests, dropped generated passwords from the mutation cache, reported copy failures, and made request
timeouts cover the response body. It was **verified locally** with 97 automated tests and a 38-step
headless-Chrome walkthrough against a local backend on a disposable database. M1 (`4b6d9c8` dependencies,
`cf105bf` implementation) was pushed to `origin/develop` on 2026-12-04.

Deployment readiness (2026-12-04, `7713cbb`, pushed 2026-12-04): the three Console `npm audit` findings are
fixed in the lockfile (0 vulnerabilities), security headers are defined in `apps/admin/public/_headers` and
tested under a local Cloudflare Pages runtime, a clean Linux build matches the Windows build byte for byte, and
the procedure is written in [deployment.md](../management-console/deployment.md). Batch 2 (night of 8–9 December
2026) created the Pages project `nityagati-admin`, the custom domain `admin.nityagati.com` and the `pages.dev`
redirect, and is complete subject to its recorded limitations
([evidence](#batch-2-cloudflare-pages-and-custom-domain-night-of-89-december-2026)). The static files are
**published** and byte-identical to the verified build. The go-live security requirement G3, production CORS for
`https://admin.nityagati.com`, was **applied** and verified on 2026-12-09
([evidence](#g3-production-cors-2026-12-09)): the production API now allows the Console's origin. The production
smoke test (step 10) **passed** on 2026-12-09 for its agreed scope
([evidence](#production-smoke-test-2026-12-09)): Platform Staff sign-in and sign-out from a browser, the read-only
pages and the timestamp display, with no writes through the Console (D8). Console writes, session expiry and the
browser check of the rate-limit message (finding 35, skipped) are **not verified** in production. The release
milestone is tagged `admin-v1.0.0` (2026-12-09, on the documentation commit `fb54d6b`); the deployed build is still
`ac0712d`. G1 is satisfied by owner confirmation (2026-12-07). G2 was applied to production nginx and
verified on 2026-12-08. Cloudflare Access is **deferred** (D10): the initial
deployment relies on application-level security.

Security audit (2026-12-04, read-only): no bypass of backend authorization was found. Without Cloudflare Access,
three requirements must be met before go-live: G1 a confirmed strong staff password, G2 login rate limiting, G3
production CORS restricted to `https://admin.nityagati.com`. G1 is satisfied by owner confirmation (2026-12-07).
G2 was rehearsed locally and then **applied** to production nginx and verified by the project owner on 2026-12-08
([evidence](#g2-production-deployment-2026-12-08)); it limits sign-in attempts per client IP only. G3 was
**applied** and verified on 2026-12-09 ([evidence](#g3-production-cors-2026-12-09)); sign-in from a browser was
verified in the smoke test the same day. See
[Security audit](#security-audit-2026-12-04) and
[deployment.md §5](../management-console/deployment.md#5-access-control).

## Repository state

| Item | Observed | Evidence |
|---|---|---|
| `nityagati-web` branch | `develop` at `fb54d6b`, locally and on `origin/develop`, **pushed** 2026-12-09 (`a136d8f..fb54d6b`, 1 commit: the smoke-test record): 0 ahead, 0 behind `origin/develop` (observed 2026-12-09, before the tag record). Earlier pushes: 2026-12-09 (`ed01e0e..a136d8f`, the G3 record; `75f7430..ed01e0e`, the watch-path verification record; `ac0712d..75f7430`, the Batch 2 Cloudflare deployment records), 2026-12-08 (`6599a26..ac0712d`, the G2 production verification records; `11d5892..499fe99` and `499fe99..6599a26`, repository-state updates; `4e9c3e5..11d5892`, the finalized G2 deployment readiness records; `2e9d952..4e9c3e5`, the G2 preparation documentation), 2026-12-07 (`dfbff9c..1aaa38f`, the D10 documentation; `1aaa38f..4508e9a`, the repository status update; `4508e9a..2e9d952`, the G1 documentation) and 2026-12-04 (`1f40eaf..dfbff9c`, 7 commits) | `git push` output; `git rev-list --left-right --count origin/develop...HEAD`; `git ls-remote` |
| Earlier 12 Console/build/docs commits | **Pushed** on 2026-10-30 (`origin/develop` was `1f40eaf`) | remote-tracking reflog |
| M1 implementation | `cf105bf` (parent `4b6d9c8`), pushed 2026-12-04 | `git log` |
| Deployment-readiness changes | `7713cbb` (lockfile security update, `public/_headers`, Zod `jitless`, deployment docs), pushed 2026-12-04 | `git log` |
| Customer application hostname (ADR-0008) | `90a1906` (documentation only), pushed 2026-12-04 | `git log` |
| Deployment readiness verification | `c43bd10` (documentation only), pushed 2026-12-04 | `git log` |
| Pages deployment decisions (D3) | `7d93ea0` (documentation only), pushed 2026-12-04 | `git log` |
| Website build watch paths decision (D5) | `dfbff9c` (documentation only), pushed 2026-12-04 | `git log` |
| `nityagati-web` tags | `admin-v1.0.0`, annotated and unsigned, created and pushed 2026-12-09: tag object `1747bc05c58d08b16467cda1407f8231c2df8590`, pointing to commit `fb54d6b167184a1763de233308ff2ed631f8c96b` (the documentation milestone; the deployed build is `ac0712d`, and `apps/admin` is unchanged between them). The only tag. The tag push started no deployment: latest deployments still `ac0712d` (`nityagati-admin`) and `1f40eaf` (`nityagati-web`) | `git show`; `git ls-remote origin refs/tags/admin-v1.0.0` and `'refs/tags/admin-v1.0.0^{}'`; `git rev-parse admin-v1.0.0^{}`; Cloudflare dashboard (project owner), 2026-12-09 |
| Root `node_modules` | Removed 2026-12-04. It was a leftover of the pre-ADR-0006 workspace, with junctions into `apps/` | removal log in the M1 report |
| `FactoryFlow360` | `develop` at `fd896cb`, locally and on `origin/develop`, **pushed** 2026-12-09 (`debfbc0..fd896cb`, 1 commit: the G3 production CORS deployment record): 0 ahead, 0 behind `origin/develop`, working tree clean (observed 2026-12-09). No backend code change since production release `4d85c94`. Earlier pushes: 2026-12-08 (`72f474d..debfbc0`, the G2 production deployment record; `4ab67e0..72f474d`, the G2 pre-deployment baseline checks; `9b115dd..4ab67e0`, the finalized G2 nginx deployment procedure; `ed221e4..9b115dd`: `d35d068`, the decision-log entry for ADR-0008, and `9b115dd`, the G2 preparation documentation). Production release `v3.16.0-db-role-separation` (`4d85c94`); G3 changed only production configuration, not the release (§49) | `git rev-list --left-right --count origin/develop...HEAD`; FactoryFlow360 `docs/backend/production_deployment.md` §48 and §49 |
| Backend Platform Staff API | Unchanged from `1ec20d4` through `ed221e4` (API, schema, service and dependency files) | `git diff 1ec20d4 ed221e4 -- <files>` |
| `FactoryFlow360` (update 2026-12-20) | `develop` at `299cdbd`; `master` at `58018a6`, tagged `v3.17.0-shared-key-retirement`. The tagged release (Web ERP readiness steps 1–5 and O31) is **deployed** (owner-confirmed) | `git log`; FactoryFlow360 `docs/ops/o31_release_plan.md` §13 |
| `nityagati-web` (update 2026-12-26) | `develop` at `77dd310`, locally and on `origin/develop`, **pushed** 2026-12-26 (`16ab6fe..77dd310`, 7 commits, a fast-forward): the Web ERP planning documents, F1 (`7c17188`), F2 (`ab7179b`), F4 (`81ec7ef`), F5 (`b44f68a`) and the F5 review correction (`77dd310`). 0 ahead, 0 behind. No fetch: the push was checked against the recorded tracking ref (`16ab6fe`), and the remote accepted it. Checked against the Cloudflare watch paths first (R1: no clear match; one uncertain path, settled by the outcome below). The untracked `F5-review.patch` is not part of the repository | `git push` output; `git rev-list --left-right --count origin/develop...HEAD`; [tracker](../roadmap/customer-web-erp-progress.md) session 19 |
| `apps/erp/` | **Update 2026-12-26:** pushed with F5 (row above); still not deployed. **Update 2026-12-25:** foundation (sprint F1, committed locally `7c17188`, not pushed): an application with a placeholder page, production and local-development security headers, and tests. Sprint F2 (typed API contract and transport, exact money and date formatting) is committed locally, not pushed. Sprint F4 (the application shell, built against a session interface until F3 provides sign-in) is committed locally, not pushed: 161 tests pass; the shell's browser review waits for F3. Not deployed ([development.md](../web-erp/development.md)). Before: does not exist (re-checked 2026-12-20). The customer Web ERP is the original product objective and stays **Planned**; no deployment is authorized (O24 open). The Bullet Bricks Flutter pilot of 2026-12-20 does not complete it | file listing; [tracker](../roadmap/customer-web-erp-progress.md) |

## Deployment state

| Item | Status | Evidence |
|---|---|---|
| Backend at `api.nityagati.com` | Running `v3.17.0-shared-key-retirement` (`58018a6`): health endpoints 200, retired routes 404/405, exactly five approved OpenAPI removals (owner-confirmed, recorded 2026-12-20). Migration `0019` confirmed just before the deployment. Release closure and rollback readiness are **open**; do not recreate or remove the backend container without separate approval. Previously `v3.16.0-db-role-separation`, **Verified** 2026-12-03 | FactoryFlow360 deployment record §48 (2026-12-03); `docs/ops/o31_release_plan.md` §13–§14 (2026-12-20) |
| Platform Staff configured in production | **Verified**: staff login, `/auth/me` and a status change succeeded, and the audit event was written | same record (2026-12-03) |
| Production Platform Staff accounts | **Verified**: one active account. No test account identified | Read-only query on production, 2026-12-04 (project owner); no personal data recorded |
| Production database timezone (affects displayed times) | A production PostgreSQL session reports `TimeZone` = `Etc/UTC` (**verified**), which supports the application's UTC assumption. Per-role or per-database settings: not recorded. The Console's timestamp display was **verified** without writes in the smoke test (2026-12-09): the existing 3 December 2026 audit event, stored as `2026-12-03 18:06:23.557756`, showed as `2026-12-03 18:06:23` UTC and `2026-12-03 23:36:23` IST | Read-only queries on production, 2026-12-04 and 2026-12-09 (project owner); [deployment.md](../management-console/deployment.md#8-production-smoke-test) item 8 |
| Console hosted at `admin.nityagati.com` (official hostname) | **Published; G3 applied 2026-12-09; read-only smoke test passed 2026-12-09.** Pages project `nityagati-admin` serves the build of `ac0712d` (byte-identical to the verified local build) at `https://admin.nityagati.com` with its certificate active; still the latest successful deployment on 2026-12-09 (smoke test pre-check A2). Since G3 (step 9) the production API allows this origin. In the smoke test (step 10) the project owner signed in and out from a browser and the read-only pages loaded ([evidence](#production-smoke-test-2026-12-09)); Console writes were not tested (D8). Initial deployment without Cloudflare Access (D10, decided 2026-12-04): Platform Staff authentication, backend authorization, login rate limiting (G2) and restricted CORS (G3), plus a confirmed strong staff password (G1) | Batch 2, night of 8–9 December 2026 (project owner); public requests, 2026-12-09 ([evidence](#batch-2-cloudflare-pages-and-custom-domain-night-of-89-december-2026)) |
| Go-live security requirements G1–G3 | G1 strong staff password: **Satisfied by owner confirmation (2026-12-07):** The existing Platform Staff password is randomly generated, exceeds 20 characters, and is unique to this account. Password strength and uniqueness are not technically verifiable by the system. Password storage uses bcrypt. No default or hardcoded Platform Staff credentials were found (read-only code review, 2026-12-07). G2 login rate limiting: **applied and production-verified 2026-12-08** (per client IP; staff 6/minute, burst 5; customer 30/minute, burst 30), after a local rehearsal the same day (FactoryFlow360 `docs/ops/nginx.md` §7.8). Normal sign-in after the limit: a FactoryFlow360 production Android app sign-in succeeded and opened the home screen, confirmed by the project owner; server-side status unverified. G3 production CORS only `https://admin.nityagati.com`: **applied and production-verified 2026-12-09** ([evidence](#g3-production-cors-2026-12-09)); sign-in from a browser verified in the smoke test the same day | [deployment.md §5](../management-console/deployment.md#5-access-control); owner confirmation, 2026-12-07; read-only code review of FactoryFlow360 `d35d068`, 2026-12-07; local G2 rehearsal, 2026-12-08; G2 production verification reported by the project owner, 2026-12-08 |
| `nityagati-admin.pages.dev` | Not an official address (decided 2026-12-04). Pages has no setting to disable it. The Bulk Redirect to `admin.nityagati.com` (step 7a) is **applied**: 301 with path and query preserved; the one deployment URL checked (`eddaed3e`) is redirected too | Cloudflare docs, read 2026-12-04; Batch 2 (project owner) |
| DNS for `admin.nityagati.com` | **Created by Pages** (step 7); resolves to Cloudflare; certificate active. Was NXDOMAIN on 2026-12-04 | Batch 2 (project owner) |
| Web Analytics on `admin.nityagati.com` | Zone automatic Web Analytics stays **on** for the website. **Off for `admin.nityagati.com`** through the Configuration Rule `Console: no Web Analytics` (*Disable Real User Monitoring*). Effect checked with public requests and in a browser: 0 `cloudflareinsights` requests out of 12, no visible CSP or console errors | Dashboard and browser DevTools (project owner); public requests, 2026-12-09 |
| Cloudflare Zero Trust | Free plan available on the account, **not activated**. Activation needs payment-card details, which may take about 10 days. Access is **deferred, not rejected** (D10): revisit Zero Trust Free then and add Access as an additional layer | Cloudflare dashboard, 2026-12-04 (project owner) |
| Production API without credentials | `/platform-admin/organizations`, `/staff`, `/audit-events` and `/auth/me` return **401**. `/docs`, `/redoc` and `/openapi.json` are public (200) | Anonymous GET requests, status codes only, 2026-12-04 |
| Zone-level HSTS for `nityagati.com` | **Off**, and stays off (D6, decided 2026-12-04). `nityagati.com` and `www.nityagati.com`, the two hostnames checked, send no `Strict-Transport-Security` header | Cloudflare dashboard (project owner) and public response headers, 2026-12-04 |
| Production CORS allows the Console origin | **Yes, since G3 (2026-12-09).** `CORS_ALLOWED_ORIGINS=https://admin.nityagati.com` and `CORS_ALLOW_ORIGIN_REGEX` empty, in the env file and in the running backend. Preflights from `https://admin.nityagati.com` return `200` with exactly that origin; `https://example.com`, `https://nityagati-admin.pages.dev` and `http://localhost:3000` are refused with `400 Disallowed CORS origin` ([evidence](#g3-production-cors-2026-12-09)). Sign-in from a browser verified in the smoke test on 2026-12-09 ([evidence](#production-smoke-test-2026-12-09)). Before G3: both values empty (step 3, 2026-12-08), and the preflight from the Console origin returned `400 Disallowed CORS origin` (Batch 2) | G3, reported by the project owner, 2026-12-09 (FactoryFlow360 `docs/backend/production_deployment.md` §49); read-only VPS commands, 2026-12-08; Batch 2 preflight, night of 8–9 December 2026 (project owner) |
| Public website `nityagati.com` | **Verified** live (2026-10-30; HTTP 200 again in Batch 2, 2026-12-09; loaded in a browser in the smoke test, 2026-12-09, with one non-blocking CSS preload warning and no red console errors). Untouched by M1 | `git status -- apps/website` is clean |
| Website build/deploy pipeline | **Verified**: Cloudflare Pages Git integration, project `nityagati-web`, root directory `apps/website`, build command `npm run build`, output directory `out`, build system V3, production branch `develop`, automatic production deployments enabled. Build watch paths were `*` when read; the D5 paths (`apps/website/*`, `package.json`, `.npmrc`, `.nvmrc`, `.node-version`) were **applied** 2026-12-04 before the push (confirmed by the project owner). The push of `dfbff9c` produced no check run or commit status during 6½ minutes of polling. The website's Deployments list, checked in Batch 2, still shows `1f40eaf` as the latest successful deployment: no push since `1f40eaf` has deployed the website (the D5 watch paths; none of those commits touched them). No website setting was changed in Batch 2; `https://nityagati.com/` returns 200. The documentation-only push of `75f7430` (2026-12-09) was observed directly: listed with "No deployment available", latest successful deployment still `1f40eaf`. A push that changes `apps/website/` has not happened since D5, so the paths are not yet shown to trigger builds. No environment variables shown in the dashboard. The build log shows Node.js 22.23.4 and npm 10.9.9. **Not yet verified:** whether Node.js 22.23.4 comes from an explicit `NODE_VERSION` setting or the build-image default | Cloudflare dashboard screenshots shared 2026-12-04 (project owner); GitHub check runs on `ed99844` and `1f40eaf` (last deployment, 2026-10-29); GitHub API for `dfbff9c`, 2026-12-04; website Deployments list, Batch 2 (project owner) |
| Continuous integration (GitHub Actions, `.github/workflows/ci.yml`) | **First run passed** 2026-12-26: run `51942268137`, triggered by the push of `77dd310` to `develop`, both jobs on `ubuntu-24.04`. Web ERP (`apps/erp`: `npm ci`, typecheck, tests, build, production headers check) passed in 27 s; Management Console (`apps/admin`: `npm ci`, typecheck, tests, build) passed in 42 s. Checks only: no deployment, no secrets, read-only permissions. No Cloudflare deployment waits for it yet (O10 open) | GitHub API (unauthenticated), 2026-12-26: run, jobs and check runs for `77dd310` |
| Cloudflare and the push of `77dd310` (2026-12-26) | **Neither project deployed it** (owner-reported). Neither `nityagati-admin` nor `nityagati-web` built `77dd310`. The push changed nothing under `apps/admin/` or `apps/website/`, and no root build file; it did add the nested `apps/erp/package.json`, which did not trigger the website's `package.json` path. The commit had no Cloudflare check run or commit status. Still not shown: that a change under `apps/admin/` or `apps/website/` triggers a build | Cloudflare dashboard, both deployment lists (project owner), 2026-12-26; GitHub API, 2026-12-26 |
| Website preview and `pages.dev` URLs | Preview deployments are public by default; their restriction is not enabled. `nityagati-web.pages.dev` and per-deployment URLs are public (no Access) | Dashboard screenshots and public requests, 2026-12-04 |

## Feature status — Management Console

Key: **Auto** = covered by automated tests (Vitest, fake backend). **Browser** = exercised in the local
headless-Chrome run against a real local backend. **Prod** = verified in production.

| Feature | Backend | Auto | Browser | Prod |
|---|---|---|---|---|
| Staff login, session check, expiry handling, redirect-back | Verified (tests) | ✅ | ✅ | **Partly verified** (smoke test, 2026-12-09): wrong password shows "Invalid email or password" (`401`); sign-in; `/auth/me` `200`; sign-out removes the token; a signed-out deep link redirects to `/login`. Not verified: expiry handling (60 minutes), redirect-back after sign-in |
| Temporary failure keeps the session (network/5xx) | n/a | ✅ | ✅ (API host blocked) | Not verified (not in the smoke test) |
| Overview (real totals, latest 5 events) | Verified | ✅ | ✅ | Loaded after sign-in (smoke test, 2026-12-09). Totals and events not compared with the database |
| Organizations list (name, mobile, email, status, created; search; pagination) | Verified | ✅ | ✅ | Loaded, also as a direct deep link (smoke test, 2026-12-09). Data compared with the database, search and pagination: not recorded |
| Create organization (validation, one-time password, copy, copy failure) | Verified | ✅ | ✅ | Not verified (a write; the smoke test writes nothing, D8) |
| One-time password protection (links, menus, breadcrumbs, Back/Forward, Sign out, tab reload) | n/a | ✅ | ✅ (programmatic `navigate()`: Auto only) | Not verified (needs a write, D8) |
| Organization details | Verified | ✅ | ✅ | Loaded (smoke test, 2026-12-09). Data compared with the database: not recorded |
| Organization users | Verified | ✅ | ✅ | Loaded (smoke test, 2026-12-09). Data compared with the database: not recorded |
| Activate / deactivate with confirmation | Verified | ✅ | ✅ | Not verified (a write, D8) |
| Platform Staff list, create, activate/deactivate, self-protection | Verified | ✅ | ✅ | List loaded (smoke test, 2026-12-09). Create, activate/deactivate and self-protection: not verified (writes, D8) |
| Audit Logs (labels, summaries, details, filters) | Verified | ✅ | ✅ | Loaded; the 3 December 2026 event's details opened and its time matched the database (smoke test, 2026-12-09). Data compared with the database and filter selection: not recorded |
| My Account (read-only) | n/a | ✅ | ✅ | Loaded (smoke test, 2026-12-09) |
| Shell: responsive sidebar, account menu, breadcrumbs, not-found, error boundary | n/a | ✅ | ✅ (1280/768/375 px) | Not verified separately: the smoke test (2026-12-09) checked the pages above, not the tablet and phone layouts, the not-found page or the error boundary |
| Staff password change | **Not available** (no endpoint) | — | — | Deferred |
| Owner password recovery | **Not available** | — | — | Deferred (separate workstream) |

The project owner signed in to the production Console on 2026-12-09 for the read-only smoke test
([evidence](#production-smoke-test-2026-12-09)). Other visual review was limited to screenshots from the headless run.

## Verification evidence

### Production smoke test (2026-12-09)

Deployment step 10 ([deployment.md §8](../management-console/deployment.md#8-production-smoke-test), where each
item's result is recorded), run by the project owner on 2026-12-09 with the existing active Platform Staff account,
following the approved plan. The optional browser check of the G2 429 message (plan part D) was **skipped**. Results
as reported by the project owner; no passwords, tokens or personal data recorded.

| Check | Result |
|---|---|
| A1. Public API requests | Preflight `OPTIONS /platform-admin/auth/login` from `https://admin.nityagati.com`: `200` with exactly that allowed origin. `GET /health`: `200`. `GET /health/db`: `{"success":true,"database":"connected"}` |
| A2. Console deployment | Latest successful production deployment of `nityagati-admin` still `ac0712d`; the documentation-only push of `a136d8f` shows "No deployment available" (Cloudflare dashboard) |
| A3. The 3 December 2026 audit event | Read-only query on production: `PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED`, target ID `c31ad3da…`, stored `created_at` `2026-12-03 18:06:23.557756` (UTC) |
| Hostnames (item 1) | `https://admin.nityagati.com` loaded; `https://nityagati-admin.pages.dev/` and `https://eddaed3e.nityagati-admin.pages.dev/` redirected to it |
| Headers and console (items 2, 3) | CSP, HSTS exactly once, COOP, CORP, Permissions-Policy, Referrer-Policy, `nosniff`, `X-Frame-Options: DENY`, `X-Robots-Tag` present. 0 `cloudflareinsights` requests; no red console errors, no visible CSP or CORS errors |
| Sign-in (items 5, 6) | Wrong password: "Invalid email or password", sign-in request `401`. Correct sign-in: Overview loaded, `/platform-admin/auth/me` `200` |
| Read-only pages (items 4, 7) | Direct deep link `/organizations?page=1` after sign-in loaded without a redirect. Organizations, organization details, organization users, Platform Staff, Audit Logs, the 3 December 2026 event's details and My Account loaded |
| Timestamp display (item 8) | `2026-12-03 18:06:23` UTC and `2026-12-03 23:36:23` IST, matching the stored `created_at` (A3). `VITE_SERVER_TIMESTAMPS` stays unset (`utc`) |
| Sign-out (item 9) | Back to sign-in; `sessionStorage` key `nityagati_admin_platform_staff_token` removed; opening Organizations directly afterwards redirected to `/login` |
| Website (item 10) | `https://nityagati.com` loaded; one non-blocking CSS preload warning in the browser console, no red errors |
| Android sign-in (item 10) | An existing FactoryFlow360 production Android account signed in and the Home screen opened. **Confirmed by the project owner on the device.** The account's mobile number and password are not recorded. **Server-side access-log entry not verified** |
| Writes | None: no create, edit, activate, deactivate or other write operation through the Console (D8) |

**Skipped:** the browser check of the G2 429 message (plan part D); finding 35 stays open.

**Not verified in production:** Console writes (creating organizations or staff, the one-time password, activate and
deactivate, staff self-protection; D8); session expiry after 60 minutes and its handling; redirect-back after
sign-in; the temporary-failure handling; the tablet and phone layouts, the not-found page and the error boundary;
deployment URLs other than `eddaed3e`; the server-side record of the Android sign-in. **Not recorded:** whether the
pages' data matched the database; a network check that only `GET` and `OPTIONS` requests reached the API;
Organizations search and pagination; which Audit Logs filter, if any, was selected.

Unchanged by the smoke test: G2 limits per client IP only; application-level per-account limiting remains deferred
(FactoryFlow360 `AUTH_AUDIT.md` M2 stays open); account lockout remains out of scope; neither G2 nor G3 is complete
brute-force protection; D9 remains in force. The smoke test did not authorize the web release tag; it was approved
separately and created as `admin-v1.0.0` (2026-12-09).

### G3 production CORS (2026-12-09)

Deployment step 9 ([deployment.md §7](../management-console/deployment.md#7-deployment-procedure)), carried out on
the VPS by the project owner, who reported the results on 2026-12-09. Full record: FactoryFlow360
`docs/backend/production_deployment.md` §49.

| Check | Result |
|---|---|
| Change | In `/opt/factoryflow360/docker-compose.prod.env`: `CORS_ALLOWED_ORIGINS=` became `CORS_ALLOWED_ORIGINS=https://admin.nityagati.com`; `CORS_ALLOW_ORIGIN_REGEX=` stayed empty. The diff against the backup showed exactly one changed line; the file stayed mode `600`. No `pages.dev` origin, no wildcard |
| Backup | `/root/cors-g3-backup-20261209-070152/docker-compose.prod.env` (directory mode `700`, root; file mode `600`), identical to the original before the edit |
| Pre-checks | All passed: clean working tree at `4d85c94`; both CORS values empty in the file and in the running backend; backend running; database healthy; local `/health` 200 |
| Backend recreation | `docker compose --env-file docker-compose.prod.env up -d --no-deps --no-build backend`. Image unchanged (`sha256:2dd372a9…`, full ID in §49); database container not recreated, still healthy. Downtime not measured |
| Running backend | Environment `[https://admin.nityagati.com]` and `[]`; parsed `['https://admin.nityagati.com']` and `None`; startup completed with no `ERROR` or `Traceback`; local `/health` 200; nginx error-log tail empty |
| Allowed origin | Preflights from `https://admin.nityagati.com` to `/platform-admin/auth/login` and `/platform-admin/auth/me`: `200`, exactly that origin, `Vary` including `Origin`, methods `GET, POST, PUT, PATCH, DELETE`, headers including `Authorization` and `Content-Type`; no wildcard origin, no credentials header |
| Refused origins | Preflights from `https://example.com`, `https://nityagati-admin.pages.dev` and `http://localhost:3000`: `400 Disallowed CORS origin`, no allow-origin header |
| Health | `GET /health` with the Console origin: `200`, exactly that allow-origin, `Vary: Origin`. Without `Origin`: `200`, no allow-origin. `GET /health/db`: `200`, database connected |
| Android sign-in | FactoryFlow360 production Android app, an existing active account: sign-in succeeded and the home screen opened. **Confirmed by the project owner.** The account's mobile number and password are not recorded. **Server-side status unverified** |

**Not verified:** sign-in from a browser and the smoke test (step 10); any cross-origin request other than
`GET /health`, such as a `POST` from the Console; the preflight for the customer `POST /auth/login`; localhost
origins other than port 3000; the CORS headers on the G2 429 in a browser (finding 35); the nginx access-log record
of the Android sign-in; the downtime during the recreation. (Later, on 2026-12-09, the smoke test verified sign-in
from a browser, including the Console's sign-in `POST`; the browser check of the 429 was skipped. See
[Production smoke test](#production-smoke-test-2026-12-09).)

Unchanged by G3: application-level per-account limiting remains deferred (FactoryFlow360 `AUTH_AUDIT.md` M2 stays
open); account lockout remains out of scope; G2 still limits per client IP only, with its limitations; neither G2
nor G3 is complete brute-force protection; D9 remains in force. G3 does not authorize the smoke test or a release
tag; each needs its own approval.

### Batch 2: Cloudflare Pages and custom domain (night of 8–9 December 2026)

Deployment steps 5, 7 and 7a ([deployment.md §7](../management-console/deployment.md#7-deployment-procedure)),
carried out by the project owner in the Cloudflare dashboard. Sources: **owner** = reported by the project owner
from the dashboard, `curl` or a browser; **outside** = public, unauthenticated requests from a development machine
to the static site only (2026-12-09). No production CORS change, no backend container recreation, no VPS change and
no real staff sign-in took place in Batch 2.

**Batch 2 is complete**, subject to the limitations listed under *Not verified* below. It does not include G3 (applied
separately on 2026-12-09), the smoke test (done separately on 2026-12-09) or the release tag (`admin-v1.0.0`, created
separately on 2026-12-09).

**Completed**

| Item | Result | Source |
|---|---|---|
| Pages project | `nityagati-admin`, repository `mgupta13th/nityagati-web`, production branch `develop`, automatic production deployments on, preview deployments None, root `apps/admin`, build `npm ci && npm run build`, output `dist`, build system version 3, variables exactly `NODE_VERSION=22` and `SKIP_DEPENDENCY_INSTALL=1` | Owner (settings read back) |
| Build watch paths | Include was **empty** after creation, against section 3's `apps/admin/*`; set to include `apps/admin/*`, exclude empty | Owner |
| First build | Commit `ac0712d`: succeeded; log shows Node.js 22, dependency install, TypeScript compilation, Vite build, asset upload | Owner |
| Served files | JS, CSS and root page **byte-identical** (SHA-256) to the local production build of 2026-12-04, which was checked under the local Pages runtime with 0 CSP violations. `apps/admin` is unchanged from `7713cbb` to `ac0712d`; that code passed the 97 tests and the 38-step browser suite (the suite ran against the dev server and a production-mode build pointed at a local API, not against these exact files) | Outside |
| Custom domain | `admin.nityagati.com` active with its certificate; DNS resolves to Cloudflare; HTTPS 200 | Owner |
| Security headers | On `/`, `/organizations?page=1` and the JS asset: CSP (`connect-src https://api.nityagati.com`), HSTS `max-age=31536000` exactly once, COOP, CORP, Permissions-Policy, Referrer-Policy, `nosniff`, `X-Frame-Options: DENY`, `X-Robots-Tag: noindex, nofollow`; no `Access-Control-Allow-Origin`; immutable caching on the asset; deep link 200 | Owner (`/`); outside (all three) |
| `pages.dev` redirect | List `nityagati_admin_pages_dev` active, rule enabled, 301 with *Preserve query string*, *Subpath matching*, *Preserve path suffix*, *Include subdomains*. `/` and `/organizations?page=1` redirect with path and query preserved; deployment URL `eddaed3e.nityagati-admin.pages.dev` redirects too | Owner |
| Zone features | Rocket Loader Off; zone HSTS Off; Zaraz Inactive; Pages project Web Analytics disabled | Owner |
| Web Analytics | Zone automatic setup is on ("Enable, excluding visitor data in the EU") and injected its beacon into the Console's HTML for browser requests (blocked by the CSP); hostname rules need Pro. Configuration Rule `Console: no Web Analytics`, `(http.host eq "admin.nityagati.com")`, *Disable Real User Monitoring (RUM)* On. After the rule: no beacon on `/`, `/login`, `/organizations?page=1` (HTML byte-identical to the build); `nityagati.com` still has its beacon | Owner (settings, rule); outside (effect) |
| Browser check after the Web Analytics rule | **Passed for the static frontend** (2026-12-09, DevTools): network filter `cloudflareinsights` 0 matching requests out of 12; all visible JavaScript requests, all 4 CSS requests and all 4 document requests returned 200; console: no visible red errors, no visible CSP or JavaScript loading errors. Does not verify API communication or Platform Staff sign-in | Owner |
| Website | `https://nityagati.com/` 200; latest successful website deployment still `1f40eaf`; no website setting changed | Owner; outside |
| Watch paths, documentation-only push | **Verified for this push.** `75f7430` (pushed 2026-12-09, changes under `docs/` only) appears in both projects' deployment lists with "No deployment available". `nityagati-admin`: latest successful deployment still `ac0712d`, so the `apps/admin/*` include rule did not build it. `nityagati-web`: latest successful deployment still `1f40eaf`, so the website's D5 paths did not build it. This shows that a small documentation-only push (1 commit, 5 files) does not build either project. Pushes with 20 or more commits or 3000 or more changed files build regardless (Cloudflare docs). It does not show that a change under `apps/admin/` or `apps/website/` does build (see *Not verified*) | Owner (Cloudflare dashboard, both projects) |
| Reason G3 is needed | `/health` answers; the preflight `OPTIONS /platform-admin/auth/login` with `Origin: https://admin.nityagati.com` returns **400 `Disallowed CORS origin`**; a sign-in attempt at `/login` shows "Unable to reach the server. Check your connection. The change may or may not have been saved. Check before trying again." Matches the empty production CORS values read in step 3 (2026-12-08) | Owner |

**Deployment procedure complete** (steps 1–11; step 6 replaced as recorded). G3 (step 9) was applied on 2026-12-09
([evidence](#g3-production-cors-2026-12-09)), and the production smoke test (step 10) passed the same day for its
agreed scope ([evidence](#production-smoke-test-2026-12-09)). Step 11 is done: Batch 2, the watch-path result, G3 and
the smoke test are recorded, and the release is tagged `admin-v1.0.0` (2026-12-09; see Repository state).

**Not verified**

| Item | State |
|---|---|
| API communication and Platform Staff sign-in from the browser | Not possible before G3. **Verified** in the smoke test on 2026-12-09, after G3: sign-in, `/auth/me`, the read-only pages and sign-out, with no red console errors and no visible CSP or CORS errors ([evidence](#production-smoke-test-2026-12-09)). Console writes not tested (D8) |
| `nityagati-admin.pages.dev` headers (step 6 as written) | Not performed: the redirect was in place first, so that hostname no longer serves the Console. The same checks were done on `admin.nityagati.com` |
| Bot Fight Mode / JavaScript Detections | Dashboard state not checked. No challenge script in the HTML (outside) |
| Email Address Obfuscation | Dashboard state not checked (no action required). No decode script in the HTML (outside) |
| Framework preset | Not recorded |
| Watch paths for app changes | Not yet observed: no push has changed `apps/admin/` or `apps/website/` since the watch paths were set. The first such push must create a deployment in that project. Until then, the base-directory assumption (deployment.md §10) is unconfirmed: a pattern that never matched would also have skipped the `75f7430` build |
| Other deployment URLs | Only `eddaed3e` was checked against the redirect |

### G2 production deployment (2026-12-08)

Production results reported by the project owner. They are separate from the local G2 rehearsal of the same day
(FactoryFlow360 `docs/ops/nginx.md` §7.4 and §7.5), which ran on a development machine and is not a production
test. Full record: `nginx.md` §7.8.

| Check | Result |
|---|---|
| Change | New `/etc/nginx/conf.d/ff-login-rate-limit.conf`; `/etc/nginx/sites-available/api.nityagati.com` updated with exact-match locations for `POST /platform-admin/auth/login` (6r/m, burst 5, `nodelay`) and `POST /auth/login` (30r/m, burst 30, `nodelay`), both keyed by `$binary_remote_addr` and counting `POST` only; a shared JSON 429 handler with `Retry-After: 60`; CORS on the 429 for exactly `https://admin.nityagati.com` |
| nginx | `nginx -t` passed before the reload; the reload succeeded; `systemctl is-active nginx` returned `active`; a final `nginx -t` passed |
| Platform Staff sign-in | Requests 1–6: 401. Requests 7–10: 429. Response body correct |
| Customer sign-in | Requests 1–31: 401. Requests 32–35: 429. Response body correct |
| 429 headers | `Retry-After: 60`, `Access-Control-Allow-Origin: https://admin.nityagati.com`, `Vary: Origin`, `Content-Type: application/json` |
| Normal sign-in after the limit (deployment step 8) | FactoryFlow360 production Android app, an existing active account with correct credentials, at least 60 seconds after the probes: sign-in succeeded and the home screen opened. **Confirmed by the project owner.** The account's mobile number and password are not recorded. **Server-side status unverified:** the nginx access-log entry, its HTTP status and whether a rate-limiting event occurred have not been inspected |
| Not yet recorded | The server-side log evidence for that sign-in; the 429 for other origins and without `Origin`; the preflight and `/health` checks; the probe source address; the backup directory and the new site-file checksum (`nginx.md` §7.8) |

Unchanged by G2: it limits per client IP only, not per account; attempts spread across many addresses are not
limited; users behind one shared mobile-carrier address or Wi-Fi share one allowance, so legitimate customer
sign-ins can be throttled; application-level per-account limiting remains deferred; account lockout remains out
of scope; D9 remains in force. G2 is not complete brute-force protection.

### Security audit (2026-12-04)

Read-only review of `apps/admin` and the FactoryFlow360 Platform Staff authentication and authorization code,
for a deployment without Cloudflare Access. No code, configuration or data was changed.

| Check | Result |
|---|---|
| Backend tests, one suite per process, disposable local databases | `platform_staff_auth` 13, `platform_staff_accounts` 24, `platform_staff_organizations` 59, `platform_audit_events` 17, `platform_admin` 20, `test_platform_admin_key_isolation.py` 4: **137 passed**, 0 failed |
| Frontend tests (`apps/admin`, Vitest) | **97 passed**, 0 failed |
| Production, anonymous GET (status codes only) | `/platform-admin/organizations`, `/staff`, `/audit-events`, `/auth/me`: 401. `/docs`, `/redoc`, `/openapi.json`: 200 |
| Backend authorization | Every `/platform-admin/*` route except `POST /platform-admin/auth/login` requires a Platform Staff token. Separate signing secret, pinned algorithm, expiry, `scope=platform_staff` and a live account check on every request. Customer tokens rejected. No bypass found |
| Frontend | Every page behind `RequireAuth` (validated with `/auth/me`); token in `sessionStorage` only, sent only as a Bearer header; no unsafe HTML rendering; strict CSP; the production bundle holds no secrets and no source maps |
| Verdict | Safe for an initial internal deployment **only after** G1 (strong staff password confirmed), G2 (login rate limiting) and G3 (production CORS only `https://admin.nityagati.com`), with D9 in force. Findings 12 and 28–34 |

Missing tests identified: a staff-secret token with a missing or wrong `scope`; a token for a staff account that
does not exist; a tampered signature, another algorithm or `alg: none`; a test that fails if any `/platform-admin`
route lacks staff or API-key protection; an inactive staff token against every endpoint; and tests for G2, the
bootstrap password rule and the other fixes once they exist.

### Deployment readiness (2026-12-04, `7713cbb`)

| Check | Result |
|---|---|
| `npm audit fix --package-lock-only` | `package.json` unchanged. Lockfile 171 → 173 entries, 22 versions changed, 2 added, 0 removed. Targets: `react-router` 7.18.4 → 7.18.7, `vite` 8.3.0 → 8.4.1, `source-map-js` 1.2.1 → 1.3.0. Pulled in by `vite` 8.4.1: `rolldown` 1.2.10 → 1.3.4 with its 15 platform bindings, `@oxc-project/types` 0.151.0 → 0.160.0, `postcss` 8.5.28 → 8.5.34, `nanoid` 3.3.19 → 3.3.20; new optional `@rolldown/binding-wasm32-wasi` and `napi-windows-process-start-time` (Windows-only). Every fixed `vite` version needs a newer `rolldown`. Peer ranges of `vitest` 5.1.2 and `@vitejs/plugin-react` 6.1.1 allow `vite` 8.4.1 |
| `npm audit` | **0 vulnerabilities** (Windows and Linux) |
| `npm ci` (clean, Windows) | exit 0; lockfile unchanged |
| `npm run typecheck` | exit 0 (also with `--noUnusedLocals --noUnusedParameters`) |
| `npm test` | **97 passed**, 8 files |
| `npm run build` | exit 0. JS 874.99 kB (265.13 kB gzip), CSS 254.85 kB (36.99 kB gzip) |
| Browser suite, Vite dev server (Vite 8.4.1) | **38/38**, 0 console errors |
| Browser suite, production build under the production headers (`wrangler pages dev`; only `connect-src` pointed at the local API) | **38/38**, **0 CSP violations**, 0 console errors. A first run was 37/38 because the test driver waited for text that also appears in a notification; the driver was fixed and the full suite rerun on a fresh database |
| Header and CSP check, production build | All headers present; SPA fallback for deep links; 0 violations in normal use; inline script, external script, foreign `fetch`, external image and native form submission all blocked. Without `'unsafe-inline'` in `style-src`, Mantine's theme is lost (tested). See [deployment.md](../management-console/deployment.md#test-evidence-2026-12-04-local) |
| Linux build (WSL Ubuntu 22.04, official Node.js 22.23.4 tarball, SHA-256 verified; npm 10.9.9) | `npm ci` exit 0, lockfile unchanged, Linux `rolldown`/`lightningcss` bindings installed; build exit 0; `dist/` **byte-identical** to the Windows build (SHA-256 of all 4 files) |
| Linux tests | First run after `npm ci`: 96/97 (one `findByRole` exceeded the 1 s default wait, 1448 ms). Then 16/16 for that file and four full runs of 97/97, two of them with caches cleared. Not reproduced on Linux; reproduced on Windows under parallel load and fixed, see finding 25 |

### M1 frontend after the correction pass (2026-12-04, Windows 11, Node 22.15.1, npm 11.4.2, from a clean `npm ci`)

| Check | Result |
|---|---|
| `npm ci` | exit 0. 170 packages. Lockfile unchanged by `npm ci` |
| Lockfile vs `4b6d9c8` | 85 → 171 entries. 0 removed. 0 existing versions or checksums changed |
| `npm run typecheck` | exit 0 (also clean with `--noUnusedLocals --noUnusedParameters`) |
| `npm test` | **97 passed, 0 failed**, 8 files. No React warnings in the output. Each new protection was also broken on purpose once (8 changes) to confirm its tests fail, then restored |
| `npm run build` | exit 0. JS 876.81 kB (265.75 kB gzip), CSS 254.85 kB (36.99 kB gzip). Vite's advisory chunk-size warning. The data router added about 54 kB (React Router 38 → 92 kB) |
| Secret scan of `src`, `.env*`, `dist` | No API-key headers, `*_API_KEY`, `SECRET_KEY` or staff JWT names |
| `npm audit` | 3 high, all in packages present before M1: `react-router` 7.18.4, `vite` 8.3.0, `source-map-js`. Not fixed in M1 (fixed later; see Deployment readiness) |
| Linux build | Not re-run in M1 (done later; see Deployment readiness) |

**Local browser run (2026-12-04, after the correction pass): 38/38 steps passed, 0 browser console errors or
warnings.** The original 23 steps ran unchanged first, followed by 15 new ones.

- **Setup:** headless Chrome driven over the DevTools protocol (scratch script, not committed) against the Vite
  dev server and a local FactoryFlow360 backend (`ed221e4`, uvicorn on 127.0.0.1:8010).
- **Database:** a disposable database `ff360_console_e2e_*` at `0019 (head)`, with system data and one staff
  account. It was dropped afterwards. The developer database was not used.
- **Steps covered:** login redirect and redirect-back, form validation, wrong password, organization create
  with one-time password and acknowledgement, deactivate with cancel and confirm, activate, users, list search,
  staff create, self-protection, staff deactivation, audit filters and details, invalid-ID rejection, Overview
  totals, mobile navigation at 375 px, account, not-found, API outage keeping the session, invalid token
  signing out.
- **New steps:** with an unrecorded password on screen, the sidebar, breadcrumb, header home link, account-menu
  link, browser Back, browser Forward and Sign out each asked first and Stay kept the password, URL and session;
  a real tab reload showed Chrome's native leave-page prompt; a refused clipboard write showed an error without
  the password and selected it; a real click copied it (clipboard permission granted to the local origin); Back
  + discard and Sign out + discard (staff password) left as asked; no prompt after acknowledgement.
- **HTTP errors seen:** only the expected ones: the deliberate wrong-password 401, two blocked requests, and the
  invalid-token 401 on `/auth/me`, sent twice within 6 ms because React StrictMode runs the session check twice
  in the dev server (the superseded check is discarded; the same pair appears in the first run's backend log).

### Backend tests (2026-10-30)

These were not re-run in M1, which changed no backend code. Results were from `FactoryFlow360/backend`, local
PostgreSQL, disposable per-suite databases:

| Suite | Result |
|---|---|
| `tests/platform_staff_auth` | 13 passed |
| `tests/platform_staff_organizations` | 59 passed |
| `tests/platform_staff_accounts` | 24 passed |
| `tests/platform_audit_events` | 17 passed |
| `tests/organization_provisioning` | 15 passed |
| `tests/platform_admin` | 20 passed |
| `tests/authentication` | 80 passed |
| **Total** | **228 passed, 0 failed** |

⚠️ These suites collide when run in a single pytest process (process-wide `os.environ` secrets at import
time). Run one suite per process:

```bash
cd FactoryFlow360/backend
for s in platform_staff_auth platform_staff_organizations platform_staff_accounts \
         platform_audit_events organization_provisioning platform_admin authentication; do
  python -m pytest tests/$s -q -p no:cacheprovider
done
```

### Independent installs (ADR-0006, 2026-10-30)

The website and admin installed and built independently on Linux (WSL Ubuntu 22.04, Node 22.15.1) and
Windows. The website install tree and export matched the deployed baseline. See
[ADR-0006](../decisions/0006-independent-app-installs.md).

## Findings

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | Unpushed Console commits | — | **Resolved**: pushed 2026-10-30. The later commits `4b6d9c8` to `dfbff9c` were pushed 2026-12-04 |
| 2 | Production CORS does not allow `https://admin.nityagati.com` | Blocker for go-live | **Resolved** 2026-12-09 by G3 (step 9): production now allows exactly `https://admin.nityagati.com`, and the preflight from that origin returns `200` (server-side and external checks, [evidence](#g3-production-cors-2026-12-09)). Sign-in from a browser was verified in the smoke test on 2026-12-09 ([evidence](#production-smoke-test-2026-12-09)). Before G3 it was confirmed twice: both CORS values empty in production (step 3, 2026-12-08), and the preflight from the Console origin returned 400 `Disallowed CORS origin` (Batch 2, night of 8–9 December 2026) |
| 3 | `admin.nityagati.com` has no DNS or hosting | Blocker for deploy | **Resolved** in Batch 2 (night of 8–9 December 2026): Pages project `nityagati-admin`, custom domain active with its certificate, DNS created by Pages |
| 4 | `Organization.is_active` was previously unenforced | — | Resolved in code (`141f053`), with tests |
| 5 | Android apps sign out only on 401; a deactivated org returns 403 | Medium (UX) | Open. Decision needed |
| 6 | Durable audit is best-effort. Staff logins and API-key provisioning are log-only | Medium (High without Access: failed sign-ins leave no durable record and raise no alert) | Open. Recommended soon after go-live (security audit). Since G2 was applied (2026-12-08), nginx logs rate-limited addresses in its error log; that is still not a durable record or an alert |
| 7 | No staff roles. Any active staff member can do everything | Medium | Accepted for v1. Stated in the UI |
| 8 | Backend test suites collide in one process | Low | Open |
| 9 | Frontend not aligned with ADR-0002; no tests; no error boundary | — | **Resolved in M1** (`cf105bf`) |
| 10 | 422 errors rendered as status text | — | **Resolved in M1**: mapped to fields |
| 11 | Stale "scaffold only" descriptions | Low | Admin fixed in M1. Website `package.json` and `components/` / `content/` READMEs still stale (website out of scope) |
| 12 | No login rate limiting or lockout for Platform Staff or customers (verified 2026-12-04: none in code, none documented for nginx; production nginx has no `limit_req`, read-only check reported by the project owner 2026-12-07). The staff sign-in endpoint is reachable from the internet with or without Access | High | Open. **Required before go-live** for `POST /platform-admin/auth/login` (G2); recommended for `POST /auth/login`. G2 covers both endpoints per client IP (nginx): rehearsed locally, then **applied** to production and verified 2026-12-08. The per-IP part is in place; it does not limit attempts spread across many addresses. Per-account limiting remains a backend workstream; lockout is out of scope |
| 13 | Root npm workspace changed the website build | — | Fixed in `436dd82`. Leftover root `node_modules` removed 2026-12-04 |
| 14 | Organizations provisioned from the Console get a **6-digit numeric** owner password, with no forced change and no per-account login rate limiting (G2, applied 2026-12-08, limits attempts per client IP only, not per account) | High | Open. Backend workstream (`generate_temporary_password`). Real organization provisioning is prohibited until this is fixed (D9, decided 2026-12-04) |
| 15 | Backend timestamps carry no UTC offset. Correct display depends on the database timezone (`VITE_SERVER_TIMESTAMPS`) | Medium | **Mitigated, not closed.** A production PostgreSQL session reports `TimeZone` = `Etc/UTC` (verified 2026-12-04), which supports the production build's UTC assumption. Per-role or per-database settings are not recorded. The Console's timestamp display was verified in smoke test item 8 (2026-12-09): the 3 December 2026 event, stored as `2026-12-03 18:06:23.557756`, showed as `18:06:23` UTC and `23:36:23` IST ([evidence](#production-smoke-test-2026-12-09)). Backend fix (timestamps with offsets) still recommended |
| 16 | 3 high `npm audit` findings in `react-router`, `vite`, `source-map-js` | Medium (dev server / SSR paths; the Console is a client-only SPA) | **Fixed in the lockfile** (2026-12-04, `7713cbb`): 0 vulnerabilities |
| 17 | Platform Staff cannot change their own password (no endpoint) | Medium | Open. Backend workstream |
| 18 | On Windows, Vitest fails when run from a lower-case drive path | Low (tooling) | Documented in [development.md](../management-console/development.md) |
| 19 | Bundle 877 kB JS (266 kB gzip) after the data router, triggering Vite's advisory warning | Low | Accepted ([ADR-0007](../decisions/0007-mantine-ui-library.md)). No optimisation in M1 |
| 20 | In-app navigation (sidebar, breadcrumbs, menu, Sign out, Back) discarded an unrecorded one-time password without warning | Medium | **Resolved in the correction pass**: data router + `useBlocker`, Sign out asks first |
| 21 | Late and simultaneous 401 handling had no automated test | Medium | **Resolved**: three session-race tests |
| 22 | Generated passwords stayed in TanStack's mutation cache for about 5 minutes after leaving the page | Low | **Resolved**: `gcTime: 0` on both create mutations |
| 23 | A failed copy of a generated password was silent | Low | **Resolved**: error notification (no password in it), password selected |
| 24 | The request timeout stopped once headers arrived, so a stalled body could hang a request | Low | **Resolved**: the deadline covers the body |
| 25 | The first organizations-list test (`organizations.test.tsx`, "shows name, mobile, email, status and created date") sometimes exceeded Testing Library's 1 s wait: once on a fresh Linux install (1448 ms), and 1/3 full runs plus 3/3 verbose runs on Windows in a scratch copy. Cause, measured: the first accessible-name computation in a fresh jsdom costs 350–860 ms, and inside `findByRole` it counts against the 1 s wait | Low (tests only; Pages does not run tests) | **Resolved** (`7713cbb`): that test waits with `findByText`, then checks the link role once with `getByRole`. 5/5 verbose full runs passed in the scratch copy and 3/3 in the repository (1277–1360 ms, which the old wait would have failed). No global timeout change |
| 26 | Zod 4's `eval` probe produced a CSP violation report on every page load under a strict CSP | Low | **Resolved** (`7713cbb`): `z.config({ jitless: true })` in `src/lib/validation.ts` |
| 27 | Website `npm audit`: 1 critical (Next.js) and 3 high (`postcss`, `sharp`, `source-map-js`) | To be assessed (static export; most advisories need a running Next.js server) | Open. Separate website task (decided 2026-12-04) |
| 28 | FactoryFlow360 `scripts/create_platform_staff.py` still accepts any non-empty password for future accounts. The existing production account's password is randomly generated, exceeds 20 characters and is unique, as confirmed by the owner on 2026-12-07; its strength cannot be independently verified by the system | Potentially critical (single factor, no rate limiting, cross-organization access) | Production password: G1 **satisfied** by owner confirmation (2026-12-07); not technically verifiable. Open: the script still accepts any non-empty password for new accounts. Recommended: a password rule in the script |
| 29 | `/docs`, `/redoc` and `/openapi.json` are public in production and list every `/platform-admin` path, including the API-key routes | Medium | Open. Recommended soon after go-live |
| 30 | No server-side sign-out or token revocation: a staff token stays valid until it expires (60 minutes by default). Deactivating the account stops it on the next request | Medium | Open. Recommended: revocation, with a staff password change (finding 17) |
| 31 | Staff sign-in is faster for an email with no account (no bcrypt check), which can reveal valid staff emails | Low–Medium (verified in code, not measured) | Open. Recommended soon after go-live |
| 32 | Staff emails are case-sensitive: two accounts can differ only in case, and sign-in needs the exact case | Low | Open |
| 33 | `PLATFORM_STAFF_TOKEN_EXPIRE_MINUTES` accepts any integer (zero, negative or very large) | Low (configuration risk) | Open |
| 34 | Platform Staff sign-in is single-factor | Medium (without Access) | Open. Recommended: staff MFA; Cloudflare Access when Zero Trust Free can be activated (D10) |
| 35 | The G2 rate-limit response (HTTP 429) is generated by nginx without CORS headers. The browser blocks it, so the Console would show its network-failure message instead of "Too many sign-in attempts" (found in the local G2 rehearsal, 2026-12-08). The Android apps are not affected | Low (usability; no security impact) | **Decided** 2026-12-08 by the project owner in the G2 readiness review: the proposed G2 configuration includes exact-origin CORS on the 429. It adds `Access-Control-Allow-Origin: https://admin.nityagati.com` and `Vary: Origin` for that exact origin only (no echoed origin, no wildcard, no `pages.dev`, no credentials header) (FactoryFlow360 `docs/ops/nginx.md` §7.3). Rehearsed locally 2026-12-08: headless Chrome at that origin read the 429 message; other origins and requests without an origin got no CORS header; normal API CORS unchanged (`nginx.md` §7.5). **Applied** with G2 on 2026-12-08: in production the 429 carried `Access-Control-Allow-Origin: https://admin.nityagati.com` and `Vary: Origin` (response headers, `nginx.md` §7.8). Open only until the Console shows the message in a browser. That became possible when G3 was applied (2026-12-09), but the smoke test of 2026-12-09 **skipped** this optional check (plan part D), so it remains open |
| 36 | When sign-in cannot reach the server, the Console shows "Unable to reach the server. Check your connection. The change may or may not have been saved. Check before trying again." The second sentence is meant for writes: `networkFailureMessage` in `apps/admin/src/api/client.ts` adds it to every non-`GET` request, sign-in included, where nothing is saved (seen at `https://admin.nityagati.com/login` in Batch 2, before G3) | Low (wording only) | Open. Recommended: a sign-in-specific message. Not a go-live blocker; no code change made |

## Open decisions

1. **403 vs 401 for a deactivated organization** (finding 5). Recommendation: keep 403 and handle
   `Organization is deactivated` explicitly in both Android apps.
2. **Console hosting**: a second Cloudflare Pages project at the official hostname `admin.nityagati.com`.
   Decided 2026-12-04: the initial deployment goes **without Cloudflare Access** (D10, superseding the earlier
   "Access required" decisions). It relies on Platform Staff authentication, backend authorization, login rate
   limiting (G2) and restricted production CORS (G3), plus a confirmed strong staff password (G1); G1–G3 are
   required before go-live. G1 is satisfied by owner confirmation (2026-12-07); G2 was applied and verified on
   2026-12-08; G3 was **applied** and verified on 2026-12-09. Access is deferred, not rejected: revisit Zero Trust Free
   when payment-card access is available (about 10 days) and add Access as an additional layer.
   `nityagati-admin.pages.dev` is not an official address. Also decided: production branch `develop` with
   automatic production deployments and no preview deployments (D3); website build watch paths (D5, applied
   2026-12-04); zone-level HSTS stays off (D6); the smoke test writes nothing through the Console (D8); and real
   provisioning waits for the owner-password fix (D9, still in force)
   ([deployment.md](../management-console/deployment.md#decisions)).
3. **Durable audit guarantees** (finding 6).
4. **Owner credential policy** (finding 14): stronger generated passwords, a forced change at first login, rate
   limiting, and how owner password recovery should work.

## Next actions (prioritized)

### P0 — review and protect

1. Go-live security requirements, each needing its own approval: G1 production staff password (finding 28),
   **satisfied** by owner confirmation 2026-12-07; G2 login rate limiting (finding 12), including CORS on the 429
   (finding 35): **applied** and production-verified 2026-12-08; the normal Android sign-in after the limit that
   deployment step 8 requires was confirmed by the project owner (server-side status unverified); G3 production
   CORS only `https://admin.nityagati.com`: **applied** and production-verified 2026-12-09 (the Android sign-in
   after the recreation confirmed by the project owner, server-side status unverified; sign-in from a browser
   verified in the smoke test, 2026-12-09).
2. Backend security workstream: stronger generated owner passwords, a staff self-service password change, and
   the security audit's post-go-live recommendations (findings 6, 14, 17 and 29–34).

### P1 — first deployment

3. Follow [deployment.md](../management-console/deployment.md#7-deployment-procedure). Steps 2, 3a and 4 are
   done (2026-12-04; the website Deployments list was checked in Batch 2: no website deployment since `1f40eaf`).
   Step 3 is done (2026-12-08: both CORS values empty). Steps 5, 7 and 7a are done (Batch 2, night of 8–9
   December 2026); step 6 was replaced by the same checks on `admin.nityagati.com`, and the browser check after the
   Web Analytics rule passed for the static frontend (2026-12-09). Step 8 is complete (G1
   satisfied; G2 applied and verified, the normal Android sign-in after the limit confirmed by the project owner,
   server-side status unverified). Step 9 is done: G3 applied and verified on 2026-12-09
   ([evidence](#g3-production-cors-2026-12-09)). Step 10, the production smoke test, **passed** on 2026-12-09 for
   its agreed scope ([evidence](#production-smoke-test-2026-12-09)): the first sign-in from a browser, the console
   check during sign-in and use (item 3) and the timezone display without writes (finding 15); the browser 429
   check was skipped (finding 35 open). Step 11 is done: the records (Batch 2, the watch-path result of the
   `75f7430` push, G3 and the smoke test) and the release tag `admin-v1.0.0` (2026-12-09). The first deployment's
   procedure is complete; the open findings and the items marked not verified remain.
4. Website `npm audit` (finding 27), as its own task.
5. Tag the web release: **done** 2026-12-09, `admin-v1.0.0` on `fb54d6b` (see Repository state).

### P2 — hardening and growth

6. Expiry warning before the 60-minute token runs out.
7. A CI job for `npm ci && npm test && npm run build` in `apps/admin`.
8. Decide the 403 handling for deactivated organizations in both Android apps.
9. Evaluate OpenAPI type generation (ADR-0005) before `apps/erp`. The next product-development workstream is Web ERP
   foundation and development planning, WEB-007 in the [tracker](../roadmap/customer-web-erp-progress.md) (owner, 2026-12-20; not started).
10. When payment-card access is available (expected in about 10 days from 2026-12-04), revisit Cloudflare
    Zero Trust Free and add Access in front of `admin.nityagati.com` and the `pages.dev` URLs as an additional
    layer (D10; plan in [deployment.md §5](../management-console/deployment.md#cloudflare-access-deferred)).

### Deferred

Staff roles, durable login audit, organization editing, reset/delete through the Console (needs
staff-authenticated backend routes first), entitlements, billing, owner password recovery (separate
workstream), and the Web ERP.
