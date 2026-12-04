# Management Console — development and testing

How to run, test and verify `apps/admin` locally. Never point a development build or a test at production.

## Install, build and test

```bash
cd apps/admin
npm ci              # installs from apps/admin/package-lock.json only (ADR-0006)
npm run typecheck   # tsc --noEmit
npm test            # Vitest: unit and integration tests, no network
npm run build       # tsc --noEmit + vite build -> dist/
npm run dev         # Vite dev server, http://localhost:5173
```

**Windows: run Vitest from an upper-case drive path.** If the shell's working directory uses a lower-case drive
letter (`d:\NITYAGATI\...`, which some VS Code terminals use), Vitest loads its own module twice and every
suite fails with *"Vitest failed to find the current suite"* or *"Cannot read properties of undefined (reading
'config')"*. Run `cd D:\NITYAGATI\nityagati-web\apps\admin` first. Builds are not affected.

Lockfile changes must stay additive and be generated with no `node_modules` above `apps/admin` (ADR-0006). There
is no root `node_modules`; do not create one.

## Configuration

| Variable | Where | Meaning |
|---|---|---|
| `VITE_API_BASE_URL` | `.env.development` (`http://localhost:8000`), `.env.production` (`https://api.nityagati.com`) | Backend origin. Shown at the bottom of the sidebar, with a **Local** badge for localhost. |
| `VITE_SERVER_TIMESTAMPS` | `.env.development` = `local`; unset in production (defaults to `utc`) | How offset-less backend timestamps are read. See below. |

`apps/admin/public/_headers` holds the production security headers, including a Content-Security-Policy whose
`connect-src` allows only `https://api.nityagati.com`. The Vite dev server does not apply it. A build pointed at
another API needs a matching `connect-src`. How to test header changes locally:
[deployment.md](deployment.md#local-header-check-for-future-changes).

A process environment variable overrides the file, for example `VITE_API_BASE_URL=http://127.0.0.1:8010 npm run dev`.
Everything prefixed `VITE_` is public: never put a secret in these files.

### Timestamps

Backend timestamps carry no UTC offset. Their columns are `DateTime` without timezone, filled by PostgreSQL
`now()`, so they are the database server's wall-clock time.

- The local PostgreSQL on the development machine runs in `Asia/Calcutta` (checked 2026-12-04 with `SHOW
  timezone`), so development uses `local`.
- Production's PostgreSQL container is assumed to run in UTC, the `postgres` image default, so production uses
  `utc`. **That assumption is not verified.** A read-only `SHOW timezone;` against production would settle it.

The proper fix is for the backend to send offsets. The frontend respects an offset whenever one is present.

## Running against a local backend

The Console needs the FactoryFlow360 backend with Platform Staff enabled:

1. The backend runs from `FactoryFlow360/backend` with its own `.env`. Platform Staff routes also need
   `PLATFORM_STAFF_JWT_SECRET_KEY` (at least 32 characters). It can be supplied in the process environment
   instead of `.env`.
2. Create a staff account with `python scripts/create_platform_staff.py` (interactive) against your **local**
   database. Organization provisioning also needs the system data from `scripts/initialize_system_data.py`.
3. CORS: the backend allows any `localhost` / `127.0.0.1` port by default, so `npm run dev` works without
   configuration.

For verification runs that create data, use a disposable database rather than your development database, and
drop it afterwards. The 2026-12-04 verification did this; see [status](../project/status.md#verification-evidence).

## Test structure

| Path | What it covers |
|---|---|
| `src/api/client.test.ts` | Error parsing (string, `{message}`, 422 arrays to field errors), network and timeout errors (including a body that stalls after the headers), 401 handling only for token-bearing requests, 5xx not treated as session failure |
| `src/lib/lib.test.ts` | Timestamp parsing, read-retry policy, JWT expiry reading, form validation mirroring the backend |
| `src/components/components.test.tsx` | Error boundary; one-time credential tab-close (`beforeunload`) protection |
| `src/test/auth.test.tsx` | Protected routes, login redirect-back, session check outcomes (401 vs network vs 5xx), expiry during use, sign-out, open-redirect protection; session races (late 401 from an old token, simultaneous 401s, 401 during the stored-session check) |
| `src/test/routes.test.tsx` | Every route renders; active navigation; breadcrumbs; unknown URLs require a session |
| `src/test/organizations.test.tsx` | List, search, pagination, create (validation, exact payload, one-time password, copy, 422/409, no retry), details, status confirmation, users |
| `src/test/credentialGuard.test.tsx` | One-time passwords: every way of leaving asks first (links, menus, breadcrumbs, `navigate()`, Back/Forward, Sign out); Stay and Discard; no prompt after acknowledgement; dropped from the mutation cache on leaving; copy failure |
| `src/test/staffAndAudit.test.tsx` | Staff list, self-protection, status change, create; audit labels, details, filters, invalid IDs; Overview totals |

`src/test/renderApp.tsx` renders the real route objects in a memory data router (`createMemoryRouter`), the same kind of router the app uses, and returns the router so tests can navigate programmatically and go Back/Forward.

`src/test/fakeBackend.ts` replaces `fetch` with an in-memory fake of the Platform Staff API. Its fixtures follow
the backend's Pydantic response schemas (see [api-contracts.md](api-contracts.md)). Requests to any other
origin fail the test.
