# Web ERP: development

`apps/erp/` is the customer Web ERP. **Foundation only (WEB-007 sprint F1, 2026-12-25):** a React + Vite + TypeScript +
Mantine application that renders a placeholder page. It has no sign-in, navigation, API call or ERP module. Those come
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

## Source structure

```text
apps/erp/
├── public/_headers            production security headers (deployed)
├── security-headers.ts        parses _headers; builds the local development policy
├── vite.config.ts             dev/preview ports and headers
├── vitest.config.ts
├── .env.development, .env.production
└── src/
    ├── main.tsx, App.tsx      entry point and the foundation placeholder page
    ├── app/                   providers and theme (Nityagati navy, as the Console)
    └── test/                  test setup, the security-header tests and the dev-server CSP test
```

Later sprints add the folders the Console uses, each in its own sprint:
- `src/api/` (F2: generated types and transport);
- `src/auth/` (F3: sign-in and session);
- `src/layouts/` (F4: the application shell);
- one folder per ERP module (Wave A and B sprints).

Shared code with the Console is extracted only under ADR-0001, after real duplication.

## Dependencies

The same packages and versions as the Console (React 19.3.0, Mantine 9.8.3, Vite 8.4.1, `@vitejs/plugin-react` 6.1.1,
TypeScript 5.9.3, Vitest 5.1.2). The version ranges are identical, and so are the resolved direct versions.

Only what F1 uses is installed. TanStack Query, React Router, React Hook Form and Zod are added in the sprints that
first use them.
