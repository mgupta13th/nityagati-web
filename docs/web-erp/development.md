# Web ERP: development

`apps/erp/` is the customer Web ERP. **Foundation (WEB-007 sprints F1, F2 and F4, 2026-12-25):** a React + Vite +
TypeScript + Mantine application with the typed API contract and transport (F2) and the application shell (F4). It has no
sign-in yet (F3), so the running app shows only a signed-out page; the shell is exercised by the tests. No ERP module is
built: every page says "In development". Later work follows the [development plan](development-plan.md), each sprint
separately approved. It is **not deployed**.

## Commands

Run from `apps/erp/`. It is an independent install with its own `package-lock.json` (ADR-0006); never install from the
repository root.

```bash
npm ci              # install exactly what package-lock.json lists
npm run dev         # development server: http://localhost:5174
npm run typecheck   # tsc --noEmit
npm test            # Vitest (jsdom); no network
npm run build       # typecheck, then vite build into dist/
npm run preview     # serve dist/ with the production headers: http://localhost:4174
npm run api:sync    # copy the backend's committed OpenAPI snapshot, then regenerate the types
npm run api:generate  # regenerate src/api/generated/schema.ts from openapi/openapi.json
```

- **Ports:** 5174 (dev) and 4174 (preview). The Console uses Vite's defaults, 5173 and 4173, so both apps can run at the
  same time. Both ports are strict: if one is busy, the command fails instead of moving to another port.
- **Open the dev server as `http://localhost:5174`,** not `127.0.0.1`: the development CSP names `localhost`.
- **Windows:** run Vitest from an upper-case drive path (`D:\...`), as for the Console.
- **If every test file fails with "Vitest failed to find the current suite",** delete `node_modules/.vite` and run the
  tests again. A dev server that was force-stopped can leave a stale lock in that cache. The folder is a Git-ignored
  cache that Vite rebuilds.

## Configuration

| Variable | File | Value |
|---|---|---|
| `VITE_API_BASE_URL` | `.env.development` | `http://localhost:8000`: a local FactoryFlow360 backend |
| `VITE_API_BASE_URL` | `.env.production` | `https://api.nityagati.com` |

Both files hold public values only. Anything prefixed `VITE_` ships to the browser; no secret ever goes in them (ADR-0004).

**Local development uses a local backend and synthetic local data** (plan decision P-1, approved 2026-12-25). The
backend's CORS already allows any `localhost` port. Local results never replace the acceptance checks in Nityagati Demo,
which run after gate W1b. Never point a local build at production.

## Security headers: production and local development

`apps/erp/public/_headers` is the **only** header file. It is the production policy, based on the Console's (see
[Console deployment §4](../management-console/deployment.md#4-security-headers) for the reason behind each directive).

| How the app is served | Headers | `connect-src` | `script-src` |
|---|---|---|---|
| **Cloudflare Pages (production)** | `public/_headers`, copied unchanged into `dist/_headers` by the build | `https://api.nityagati.com` only | `'self'` |
| `npm run preview` | The same file, applied by Vite's preview server | `https://api.nityagati.com` only | `'self'` |
| `npm run dev` | Built in memory from the same file by `security-headers.ts` | `http://localhost:8000`, plus the dev server's own origin (`http://localhost:5174`, `ws://localhost:5174`) for hot reload | `'self'` plus the SHA-256 hash of the one inline script the dev server injects (React Fast Refresh's preamble) |

- **The development policy is never written to a file,** so nothing local can reach `public/` or `dist/`.
- **It differs from production in two directives only.** It drops HSTS because the dev server is plain HTTP. Everything
  else is identical.
- **It never uses `'unsafe-inline'` for scripts.** The preamble hash is computed when the dev server starts, from the
  installed `@vitejs/plugin-react` (`preambleCode`), so it follows plugin upgrades.
- **The development API must be a loopback origin.** `security-headers.ts` refuses any other API origin, including
  production, and any script source that is not a SHA-256 hash.

Two test files enforce this on every `npm test`.

`src/test/securityHeaders.test.ts`:
- the production `connect-src` is exactly `https://api.nityagati.com`;
- `_headers` contains no `localhost`, `127.0.0.1`, `http://` or `ws://`;
- `.env.production` matches the production API;
- the development policy changes only `connect-src` and `script-src`, and adds only hashes;
- non-local API origins are refused.

`src/test/devServerCsp.test.ts` (Node environment):
- starts the app's own dev-server configuration in middleware mode, with no port, WebSocket or file watcher;
- transforms `index.html` as the browser receives it;
- checks that every injected inline script's SHA-256 hash is in the served `script-src`, and that nothing broader is
  there.

If a plugin upgrade changes the injected script, this test fails instead of the dev page loading blank.

**Which `.env` file the dev server reads.** It reads `.env.development` from `apps/erp/` wherever `vite` is started.
The policy applies to every dev-server mode except a test run. A mode whose `.env` files name no loopback API makes the
dev server refuse to start, rather than serve without a policy.

### Verification (2026-12-25, local)

Headless Chrome 159 opened both servers through a test harness kept outside the repository. The harness added a probe
page that records CSP violations and tries two connections. Nothing was sent to production.

| Check | `npm run dev` | `npm run preview` |
|---|---|---|
| `Content-Security-Policy` served | Development policy above | Production policy, identical to the value in `_headers` |
| App page renders (heading "Nityagati ERP") | Yes | Yes |
| CSP refusals on the app page | 0 | 0 |
| Probe: inline script | Blocked | Blocked |
| Probe: `fetch` to `http://localhost:8000` | **Allowed** by CSP (the fetch failed only because no backend was running) | **Refused** by CSP |
| Probe: `fetch` to an unlisted loopback origin (`http://127.0.0.2:9`) | Refused | Refused |

A control run on the probe page confirmed that the browser log records refusals, so "0" is a real result. Mutation
checks confirmed that the tests fail if a local origin is added to `_headers`, and if the preamble hash is computed
wrongly.

**Still to verify at gate W1a:** the deployed `app.nityagati.com` (or preview address) serves these headers, including
the Pages-only rules (`! Access-Control-Allow-Origin`, `/assets/*` caching), which Vite's preview server does not apply.

## API contract and transport (F2)

The contract flows in one direction, and a test checks each step:

| Step | File | Checked by |
|---|---|---|
| 1. The backend exports its contract | FactoryFlow360 `backend/openapi/openapi.json` (`scripts/export_openapi.py`) | The backend's OpenAPI tests and FLT-2 |
| 2. A byte-for-byte copy of the **committed** snapshot | `openapi/openapi.json`, with its source commit and SHA-256 in `openapi/source.json` | `src/api/contract.test.ts`: the SHA-256 matches |
| 3. Customer routes only | In memory (`scripts/openapi-customer.mjs`): the Platform Staff paths and every schema only they use are removed | `contract.test.ts`: exactly those paths removed, no dangling reference, no unused schema |
| 4. Generated types | `src/api/generated/schema.ts` (`openapi-typescript` 7.13.0, pinned exactly) | `contract.test.ts`: regenerating gives exactly the committed file |
| 5. The transport | `src/api/client.ts` | `client.test.ts` (behaviour) and `client.types.test.ts` (compile-time). `contract.test.ts` also checks that every customer route fits what the transport supports: JSON bodies, one success status, path parameters matching the path, no header or cookie parameters. A future contract that needs more fails at `api:sync` time instead of being typed wrongly |

**Updating the contract after a backend change.**
1. Commit the new snapshot in FactoryFlow360.
2. Run `npm run api:sync` in `apps/erp`.
3. Review the diff of the three generated files, then run the tests.

`api:sync` reads FactoryFlow360 only, and only through Git: it copies the snapshot as committed (`git show`), never the
working tree. It refuses if the backend snapshot has uncommitted changes. The default checkout is the sibling folder
`../FactoryFlow360`; set `FF360_DIR` to use another. Never edit `openapi/` or `src/api/generated/` by hand.

**Current contract:** FactoryFlow360 `427585a` (the snapshot in production release v3.17.0).
- The full snapshot has 119 paths (172 operations).
- The customer view has 110 paths. The 9 `/platform-admin/*` paths of the Management Console are removed.

`apps/erp/.gitattributes` stores the snapshot without line-ending conversion, so its SHA-256 holds on every checkout. The
generated file is kept at LF.

**The transport** (`src/api/client.ts`, adapted from the Console's) exposes one typed object, `api`. For example:

```ts
const sale = await api.get("/sales/{sale_id}", { path: { sale_id }, token });
const book = await api.get("/reports/day-book", { query: { from_date, to_date }, token });
```

- **Typed calls only.** The path must be a customer route that supports the method. Path parameters, required query
  parameters and request bodies are required and typed, and the success response is typed. A wrong call does not
  compile. There is no untyped request function, so a Platform Staff route cannot be called by mistake.
- **`src/api/customerOnly.test.ts`** fails if any file under `src`, including the generated one, names
  `/platform-admin` or `/organization-provisioning`.
- **Errors** become `ApiError`:
  - `status`, which is 0 for network failures and timeouts;
  - `message`;
  - `fieldErrors`, from a 422;
  - `code`, from `{"detail": {"code"}}` bodies such as `BUSINESS_DAY_CLOSED` or `WEB_ERP_ROLE_NOT_ALLOWED` (ADR-0009
    §11.2).
- **Kept from the Console:**
  - one deadline for the whole exchange: 30 s for reads, 60 s for writes;
  - a failed write says it "may or may not have been saved";
  - no automatic retry (BE-8);
  - a 401 on a token-bearing request calls the session handler (F3), but network errors and 5xx never do.
- **Configuration guard:** every request checks that `VITE_API_BASE_URL` is an `http(s)` origin with no path. A missing or
  malformed value fails clearly and sends nothing.
- **Not here yet:** the session itself (F3) and TanStack Query (added with the first page that loads data).

**Money and dates.**
- `src/lib/money.ts` formats the API's amounts with Indian grouping (`12,34,567.89`). It accepts both decimal strings
  and numbers, rounds half away from zero, and works on the digits, never through floating point. It refuses
  malformed values instead of guessing.
- `src/lib/businessDate.ts` validates `YYYY-MM-DD` and formats it (`25 Dec 2026`) without time-zone shifts. It also gives
  today's date in India (Asia/Kolkata) whatever the browser's time zone.
- The Web ERP never calculates balances or totals (ADR-0009 §10).

**Verification (2026-12-25, local):**
- Typecheck passes and 111 tests pass.
- Mutation checks:
  - weakening the transport's types makes an `@ts-expect-error` line unused, so the typecheck fails;
  - adding a Platform Staff path to a source file fails the scan;
  - editing the generated file fails the drift test;
  - a header parameter added to the snapshot fails the "fits the transport" test.
- **`api:sync`'s refusals are tested (F5):** its rules live in `scripts/sync-core.mjs`. `src/api/sync.test.ts` drives
  them with a fake repository: a dirty, staged or untracked snapshot, no commit, truncated JSON and invalid UTF-8 are
  all refused before anything is written. A clean snapshot reproduces the committed `source.json` exactly.
- The production bundle is unchanged, because no page imports the transport yet. It contains no snapshot content and
  no platform path.

## Application shell (F4)

Decisions (ADR-0009 S9, 2026-12-25):
- **Built before F3,** against a session interface (`src/session/session.tsx`). A session holds a client-side `id`, the
  token, and the user's name and role, plus a `signOut` action. F3 provides the real session. Until then nothing creates
  one, so the running app shows the signed-out page at every address, and the tests drive the shell with a fake session.
- **Cached data belongs to one session.** Every query key starts with `sessionKey(session)` (the session `id`, never
  the token), so a new session never reuses another's data, even data still fresh. F3 must also clear the query cache
  on sign-out, as the Console does.
- **O11:** designed for 1280 px and fully usable down to 1024 px. Below 1024 px a notice asks for a wider window.
- **Demo marker:** shown when the organization's name is exactly `Nityagati Demo`. It is a visual marker, never a
  security check: the backend allow-list decides access (C13). No organization ID is stored in the app.

What the shell provides (`src/layouts/`, `src/app/`, `src/pages/`):

| Part | Behaviour |
|---|---|
| Header | The brand mark; the organization name from `GET /organization`, with the Demo badge; an account menu with the user's name and role, "Change password" and "Sign out" |
| Menu | Sections (Books, Reports, Masters, Transactions, Organization), built from `GET /permissions/me`. It shows a loading state, and an error with "Try again" if the permissions fail. Wave B entries carry "In development" |
| Footer of the menu | The API host (with a "Local" badge for a local backend) and the build identifier: the short commit SHA from Cloudflare Pages (`CF_PAGES_COMMIT_SHA`), or `local` |
| Pages | Every menu entry has its own address (`src/layouts/navigation.ts`). Until its sprint builds it, the page shows "In development" and loads no data. Unknown addresses show a not-found page inside the shell. The browser tab is titled with the page |
| Errors | An error boundary per page: a crash shows a recoverable message, and navigating away recovers |
| Lists | `src/lib/useListParams.ts`: page, page size (20, 50 or 100), sort (`?sort=-name` for descending, only fields the list allows) and search are kept in the URL. Defaults are left out, and changing the search, sort or size returns to page 1 |

**Menu visibility is presentation only.** Each entry's rule in `navigation.ts` mirrors the backend guard named in its
comment, for example `require_report_access("TRIAL_BALANCE")`. The backend still refuses what a role may not do, and a
hidden page's address still opens: its data, once built, will come from the backend. Recheck the rules when a page is
built or a backend guard changes.

**Requests:** the shell makes two reads, `GET /permissions/me` and `GET /organization`, with the session token and no
organization ID (ADR-0009 §6.3). TanStack Query retries reads only after network errors or 5xx, never writes (as in the
Console).

**Verification (2026-12-25, local):**
- Typecheck passes, 161 tests pass (14 files), and the build passes.
- Tests drive the real routes with a fake session and the fake backend. They cover:
  - the signed-out page, with no API call, at three addresses (every route sits behind the same guard);
  - header, menu and pages for an owner, and the hidden entries for a restricted manager;
  - every address, the not-found page and sign-out;
  - the Demo marker, loading failures with retry, and the narrow-screen notice;
  - the error boundary and the list parameters;
  - a session switch with the app's real 30-second cache, which never shows the previous session's organization;
  - the read-retry rule.
- Mutation checks were all caught:
  - making every report key count as allowed;
  - a case-insensitive Demo check;
  - rendering the shell without a session;
  - cache keys not scoped to the session.
- Headless Chrome 159 checked both the dev server and the production preview. The signed-out page renders at `/` and
  at a deep link, with 0 CSP refusals and 0 console errors. The CSP probes are unchanged.
- **Not yet checked in a browser:** the shell itself, because the running app has no session until F3. Its visual review
  at 1024 and 1280 px waits for F3.
- **Bundle:** 605 KB (186 KB gzipped), against the Console's 875 KB. It contains no platform path and no snapshot
  content. The two occurrences of `localhost` are React Router's internal URL base and the API-host label's check;
  neither is a network destination.
- **Bundle-size warning:** Vite warns that the chunk is over its 500 KB advisory limit; the Console's bundle is over it
  too. It is not a defect. Route-level code splitting (pages loaded on demand) is planned with the first real Wave A
  pages, before the bundle grows further.

## Continuous integration (F5)

`.github/workflows/ci.yml` runs on every push and pull request to `develop` and `master`, and on demand. It deploys
nothing and uses no secret.

| Job | Folder | Steps |
|---|---|---|
| Web ERP | `apps/erp` | `npm ci`, `npm run typecheck`, `npm test`, `npm run build`; then `dist/_headers` must equal `public/_headers` and name no local origin |
| Management Console | `apps/admin` | `npm ci`, `npm run typecheck`, `npm test`, `npm run build` |

- **Same commands as locally:** each job runs from its app's own folder (ADR-0006), on Ubuntu 24.04 with Node 22. That
  is the major version Cloudflare Pages builds with (`NODE_VERSION=22`).
- **Security:**
  - the workflow may only read the repository (`permissions: contents: read`);
  - the checkout does not keep its credentials;
  - there is no `pull_request_target` trigger;
  - each action is pinned to a full commit SHA, with its release tag beside it: `actions/checkout` v7.0.1 and
    `actions/setup-node` v7.2.0. Update the SHA and the tag together.
- **Runs and cancellation** (the `concurrency` block):
  - **pull requests:** one group per pull request. A newer push to the pull request cancels its earlier run, so only
    its latest commit is checked;
  - **pushes to `develop` and `master`, and manual runs:** each run has a group of its own (its run ID). It is not
    cancelled, replaced or delayed by another run in the same concurrency group, and it does not cancel another run.
    One group per branch would not be enough: GitHub keeps a single pending run per group and cancels the older
    pending one, even without `cancel-in-progress`;
  - **one run per push:** GitHub checks the commit the branch points to after the push. When several commits are pushed
    together, only the last one gets a result, so not every commit has its own.
- **Not included:**
  - **a linter:** neither app has one configured, and the strict TypeScript check is the static check. Adding ESLint
    would be a separate decision;
  - **the public website build:** Cloudflare builds it, and AGENTS.md's manual Linux build rule still applies;
  - **`api:sync`:** CI tests the committed contract and does not need FactoryFlow360.
- **Deployment:** whether a Pages deployment must wait for this workflow is open decision O10 (before W1a).

**Verification (2026-12-26, local).** The workflow has not run on GitHub yet: that needs a push, which needs approval.
- **Linux emulation:** in WSL Ubuntu, with the official Node 22.24.0 Linux build (checksum verified against nodejs.org,
  npm 10.9.9), a clean clone of the repository plus the F5 changes ran both jobs' steps exactly. All passed:
  - Web ERP: 171 tests in 15 files, the build and the headers step;
  - Console: 97 tests in 8 files, and the build.

  This was the first Linux run of the ERP's tests.
- **Workflow file:** it parses as YAML with the intended triggers, read-only permissions, pinned actions and steps.
- **Mutation checks, both caught:** a local origin added to `_headers` fails the headers step, and dropping the sync
  script's dirty-snapshot check fails 3 tests.

## Source structure

```text
apps/erp/
├── public/_headers            production security headers (deployed)
├── security-headers.ts        parses _headers; builds the local development policy
├── vite.config.ts             dev/preview ports and headers
├── vitest.config.ts
├── .env.development, .env.production
├── .gitattributes             no line-ending conversion of the snapshot
│                              (CI: .github/workflows/ci.yml at the repository root)
├── openapi/                   the backend's snapshot (copy) and its source record
├── scripts/                   api:sync (rules in sync-core.mjs) and api:generate
└── src/
    ├── main.tsx, App.tsx      entry point; the router and providers
    ├── api/                   typed transport, contract tests; generated/ is the generated contract
    ├── app/                   providers, theme, query client, routes, the shell's two queries
    ├── session/               the session interface (F3 provides the real session)
    ├── layouts/               the shell, the menu model, the narrow-screen notice
    ├── pages/                 the in-development, not-found and signed-out pages
    ├── components/            error boundary, page header, loading, error and empty states (from the Console)
    ├── lib/                   money, business dates, list parameters, the Demo rule, build information
    └── test/                  test setup, fake backend, app renderer, shell and security-header tests
```

Later sprints add sign-in (F3, in `src/session/`) and one folder per ERP module (Wave A and B sprints).

Shared code with the Console is extracted only under ADR-0001, after real duplication.

## Dependencies

The same packages and versions as the Console (React 19.3.0, Mantine 9.8.3, Vite 8.4.1, `@vitejs/plugin-react` 6.1.1,
TypeScript 5.9.3, Vitest 5.1.2). The version ranges are identical, and so are the resolved direct versions.

Only what is used is installed:
- **F2** added one development dependency, `openapi-typescript` 7.13.0, pinned exactly because the committed generated
  file depends on its version.
- **F4** added React Router 7.18.7, TanStack Query 5.108.4 and `@tabler/icons-react` 3.55.0, plus
  `@testing-library/user-event` 14.6.14 for tests. All four use the Console's version ranges and resolved versions.
- **Later:** React Hook Form and Zod are added in the sprint that builds the first form.
