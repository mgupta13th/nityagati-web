# Project status — verified baseline

**Last verified:** 2026-12-04. Re-verify anything older than the latest backend or web commit before relying on it.

## Summary

The Management Console v1 has been rebuilt on Mantine (task M1): a responsive application shell, an Overview
dashboard, a My Account page, readable Audit Logs, and hardened session and error handling. A review
correction pass then protected one-time passwords from every way of leaving the page, added session-race
regression tests, dropped generated passwords from the mutation cache, reported copy failures, and made request
timeouts cover the response body. It was **verified locally** with 97 automated tests and a 38-step
headless-Chrome walkthrough against a local backend on a disposable database. The M1 implementation is **uncommitted** (only its dependency commit `4b6d9c8` is
committed, locally). The Console is **not deployed**. Hosting, DNS for `admin.nityagati.com` and production
CORS are still missing; those were last checked on 2026-10-30.

## Repository state

| Item | Observed (2026-12-04) | Evidence |
|---|---|---|
| `nityagati-web` branch | `develop`, ahead of `origin/develop` by 1 (`4b6d9c8`, M1 dependencies), not pushed | `git status --branch` |
| Earlier 12 Console/build/docs commits | **Pushed** on 2026-10-30 (`origin/develop` = `1f40eaf`) | remote-tracking reflog |
| M1 implementation | Uncommitted working-tree changes in `apps/admin/` and `docs/`; awaiting review | `git status` |
| `nityagati-web` tags | none | `git tag` |
| Root `node_modules` | Removed 2026-12-04. It was a leftover of the pre-ADR-0006 workspace, with junctions into `apps/` | removal log in the M1 report |
| `FactoryFlow360` | `develop` at `ed221e4`. Production release `v3.16.0-db-role-separation` (`4d85c94`) | `git log`; FactoryFlow360 `docs/backend/production_deployment.md` §48 |
| Backend Platform Staff API | Unchanged from `1ec20d4` through `ed221e4` (API, schema, service and dependency files) | `git diff 1ec20d4 ed221e4 -- <files>` |
| `apps/erp/` | does not exist | file listing |

## Deployment state

| Item | Status | Evidence |
|---|---|---|
| Backend at `api.nityagati.com` | **Verified** running `v3.16.0-db-role-separation`, migration `0019` | FactoryFlow360 deployment record §48 (2026-12-03) |
| Platform Staff configured in production | **Verified**: staff login, `/auth/me` and a status change succeeded, and the audit event was written | same record (2026-12-03) |
| Production database timezone (affects displayed times) | **Unknown**. Assumed UTC (`postgres` image default) | needs a read-only `SHOW timezone;` |
| Console hosted at `admin.nityagati.com` | **Blocked**: not deployed, no DNS | last checked 2026-10-30 |
| Production CORS allows the Console origin | **Blocked** | last checked 2026-10-30 |
| Public website `nityagati.com` | **Verified** live (2026-10-30). Untouched by M1 | `git status -- apps/website` is clean |
| Website build/deploy pipeline | **Verified**: Cloudflare Pages Git integration. Every push to `develop` deploys the website | GitHub check run on `ed99844` |

## Feature status — Management Console

Key: **Auto** = covered by automated tests (Vitest, fake backend). **Browser** = exercised in the local
headless-Chrome run against a real local backend. **Prod** = verified in production.

| Feature | Backend | Auto | Browser | Prod |
|---|---|---|---|---|
| Staff login, session check, expiry handling, redirect-back | Verified (tests) | ✅ | ✅ | Blocked |
| Temporary failure keeps the session (network/5xx) | n/a | ✅ | ✅ (API host blocked) | Blocked |
| Overview (real totals, latest 5 events) | Verified | ✅ | ✅ | Blocked |
| Organizations list (name, mobile, email, status, created; search; pagination) | Verified | ✅ | ✅ | Blocked |
| Create organization (validation, one-time password, copy, copy failure) | Verified | ✅ | ✅ | Blocked |
| One-time password protection (links, menus, breadcrumbs, Back/Forward, Sign out, tab reload) | n/a | ✅ | ✅ (programmatic `navigate()`: Auto only) | Blocked |
| Organization details | Verified | ✅ | ✅ | Blocked |
| Organization users | Verified | ✅ | ✅ | Blocked |
| Activate / deactivate with confirmation | Verified | ✅ | ✅ | Blocked |
| Platform Staff list, create, activate/deactivate, self-protection | Verified | ✅ | ✅ | Blocked |
| Audit Logs (labels, summaries, details, filters) | Verified | ✅ | ✅ | Blocked |
| My Account (read-only) | n/a | ✅ | ✅ | Blocked |
| Shell: responsive sidebar, account menu, breadcrumbs, not-found, error boundary | n/a | ✅ | ✅ (1280/768/375 px) | Blocked |
| Staff password change | **Not available** (no endpoint) | — | — | Deferred |
| Owner password recovery | **Not available** | — | — | Deferred (separate workstream) |

No person has used the Console interactively. Visual review was limited to screenshots from the headless run.

## Verification evidence

### M1 frontend after the correction pass (2026-12-04, Windows 11, Node 22.15.1, npm 11.4.2, from a clean `npm ci`)

| Check | Result |
|---|---|
| `npm ci` | exit 0. 170 packages. Lockfile unchanged by `npm ci` |
| Lockfile vs `4b6d9c8` | 85 → 171 entries. 0 removed. 0 existing versions or checksums changed |
| `npm run typecheck` | exit 0 (also clean with `--noUnusedLocals --noUnusedParameters`) |
| `npm test` | **97 passed, 0 failed**, 8 files. No React warnings in the output. Each new protection was also broken on purpose once (8 changes) to confirm its tests fail, then restored |
| `npm run build` | exit 0. JS 876.81 kB (265.75 kB gzip), CSS 254.85 kB (36.99 kB gzip). Vite's advisory chunk-size warning. The data router added about 54 kB (React Router 38 → 92 kB) |
| Secret scan of `src`, `.env*`, `dist` | No API-key headers, `*_API_KEY`, `SECRET_KEY` or staff JWT names |
| `npm audit` | 3 high, all in packages present before M1: `react-router` 7.18.4, `vite` 8.3.0, `source-map-js`. Not fixed in M1 |
| Linux build | **Not re-run** after M1 |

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
| 1 | Unpushed Console commits | — | **Resolved**: pushed 2026-10-30. `4b6d9c8` and the M1 working tree are local only |
| 2 | Production CORS does not allow `https://admin.nityagati.com` | Blocker for deploy | Open (last checked 2026-10-30) |
| 3 | `admin.nityagati.com` has no DNS or hosting | Blocker for deploy | Open |
| 4 | `Organization.is_active` was previously unenforced | — | Resolved in code (`141f053`), with tests |
| 5 | Android apps sign out only on 401; a deactivated org returns 403 | Medium (UX) | Open. Decision needed |
| 6 | Durable audit is best-effort. Staff logins and API-key provisioning are log-only | Medium | Open. Accepted for v1 unless changed |
| 7 | No staff roles. Any active staff member can do everything | Medium | Accepted for v1. Stated in the UI |
| 8 | Backend test suites collide in one process | Low | Open |
| 9 | Frontend not aligned with ADR-0002; no tests; no error boundary | — | **Resolved in M1** (uncommitted) |
| 10 | 422 errors rendered as status text | — | **Resolved in M1**: mapped to fields |
| 11 | Stale "scaffold only" descriptions | Low | Admin fixed in M1. Website `package.json` and `components/` / `content/` READMEs still stale (website out of scope) |
| 12 | Login rate limiting for Platform Staff and customers | Unknown → none found in code | Open. Backend workstream |
| 13 | Root npm workspace changed the website build | — | Fixed in `436dd82`. Leftover root `node_modules` removed 2026-12-04 |
| 14 | Organizations provisioned from the Console get a **6-digit numeric** owner password, with no forced change and no login rate limiting | High | Open. Backend workstream (`generate_temporary_password`) |
| 15 | Backend timestamps carry no UTC offset. Correct display depends on the database timezone (`VITE_SERVER_TIMESTAMPS`) | Medium | **Unresolved.** The production build assumes UTC, which is not verified; production times may be wrong until `SHOW timezone;` is checked. Backend fix recommended |
| 16 | 3 high `npm audit` findings in `react-router`, `vite`, `source-map-js` | Medium (dev server / SSR paths; the Console is a client-only SPA) | Open. Separate dependency-update task before deployment |
| 17 | Platform Staff cannot change their own password (no endpoint) | Medium | Open. Backend workstream |
| 18 | On Windows, Vitest fails when run from a lower-case drive path | Low (tooling) | Documented in [development.md](../management-console/development.md) |
| 19 | Bundle 877 kB JS (266 kB gzip) after the data router, triggering Vite's advisory warning | Low | Accepted ([ADR-0007](../decisions/0007-mantine-ui-library.md)). No optimisation in M1 |
| 20 | In-app navigation (sidebar, breadcrumbs, menu, Sign out, Back) discarded an unrecorded one-time password without warning | Medium | **Resolved in the correction pass**: data router + `useBlocker`, Sign out asks first |
| 21 | Late and simultaneous 401 handling had no automated test | Medium | **Resolved**: three session-race tests |
| 22 | Generated passwords stayed in TanStack's mutation cache for about 5 minutes after leaving the page | Low | **Resolved**: `gcTime: 0` on both create mutations |
| 23 | A failed copy of a generated password was silent | Low | **Resolved**: error notification (no password in it), password selected |
| 24 | The request timeout stopped once headers arrived, so a stalled body could hang a request | Low | **Resolved**: the deadline covers the body |

## Open decisions

1. **403 vs 401 for a deactivated organization** (finding 5). Recommendation: keep 403 and handle
   `Organization is deactivated` explicitly in both Android apps.
2. **Console hosting target** for `admin.nityagati.com`. It must serve an SPA fallback to `index.html` and
   allow CSP headers.
3. **Durable audit guarantees** (finding 6).
4. **Owner credential policy** (finding 14): stronger generated passwords, a forced change at first login, rate
   limiting, and how owner password recovery should work.

## Next actions (prioritized)

### P0 — review and protect

1. Review and commit the M1 working tree (approval needed). A push to `develop` also deploys the website build.
2. Backend security workstream: stronger generated owner passwords, login rate limiting, and a staff
   self-service password change (findings 12, 14 and 17).

### P1 — first deployment

3. Dependency-update task for the `npm audit` findings (finding 16), with a full test run.
4. Read-only check of the production database timezone (finding 15).
5. Choose hosting, create DNS, add the Console origin to production CORS (production changes, approval needed),
   deploy `apps/admin` with an SPA fallback, CSP, `noindex` and HTTPS. Then run a production smoke test with a
   dedicated test organization.
6. Tag the web release.

### P2 — hardening and growth

7. Expiry warning before the 60-minute token runs out.
8. Linux build re-verification. A CI job for `npm ci && npm test && npm run build` in `apps/admin`.
9. Decide the 403 handling for deactivated organizations in both Android apps.
10. Evaluate OpenAPI type generation (ADR-0005) before `apps/erp`.

### Deferred

Staff roles, durable login audit, organization editing, reset/delete through the Console (needs
staff-authenticated backend routes first), entitlements, billing, owner password recovery (separate
workstream), and the Web ERP.
