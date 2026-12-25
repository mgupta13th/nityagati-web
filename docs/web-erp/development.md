# Web ERP: development

`apps/erp/` is the customer Web ERP. **Foundation (WEB-007 sprints F1 and F2, 2026-12-25):** a React + Vite +
TypeScript + Mantine application that renders a placeholder page, with the typed API contract and transport (F2) not yet
used by any page. It has no sign-in, navigation or ERP module. Those come
in later sprints of the [development plan](development-plan.md), each separately approved. It is **not deployed**.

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
- **Not tested:** `api:sync`'s refusal when the backend snapshot has uncommitted changes. Only the clean path has run;
  testing the refusal needs a throwaway Git repository, which is left for CI (F5).
- The production bundle is unchanged, because no page imports the transport yet. It contains no snapshot content and
  no platform path.

## Source structure

```text
apps/erp/
├── public/_headers            production security headers (deployed)
├── security-headers.ts        parses _headers; builds the local development policy
├── vite.config.ts             dev/preview ports and headers
├── vitest.config.ts
├── .env.development, .env.production
├── .gitattributes             no line-ending conversion of the snapshot
├── openapi/                   the backend's snapshot (copy) and its source record
├── scripts/                   api:sync and api:generate
└── src/
    ├── main.tsx, App.tsx      entry point and the foundation placeholder page
    ├── api/                   typed transport, contract tests; generated/ is the generated contract
    ├── app/                   providers and theme (Nityagati navy, as the Console)
    ├── lib/                   money and business-date formatting
    └── test/                  test setup, the fake backend, the security-header and dev-server CSP tests
```

Later sprints add the folders the Console uses, each in its own sprint:
- `src/auth/` (F3: sign-in and session);
- `src/layouts/` (F4: the application shell);
- one folder per ERP module (Wave A and B sprints).

Shared code with the Console is extracted only under ADR-0001, after real duplication.

## Dependencies

The same packages and versions as the Console (React 19.3.0, Mantine 9.8.3, Vite 8.4.1, `@vitejs/plugin-react` 6.1.1,
TypeScript 5.9.3, Vitest 5.1.2). The version ranges are identical, and so are the resolved direct versions.

Only what is used is installed. F2 added one development dependency, `openapi-typescript` 7.13.0, pinned exactly because
the committed generated file depends on its version. TanStack Query, React Router, React Hook Form and Zod are added in
the sprints that first use them.
