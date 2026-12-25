# Web ERP v1.0 development plan (WEB-007)

| | |
|---|---|
| Status | **Approved by the owner, 2026-12-25** (ADR-0009 S8), with clarifications A and B (§3). Sprint F1 authorized; every later sprint still needs its own approval |
| Task | WEB-007 in the [tracker](../roadmap/customer-web-erp-progress.md) |
| Decisions | [ADR-0009](../decisions/0009-customer-web-erp-v1.md) owns every decision. This plan orders the work and proposes options; it decides nothing |
| Authorizes | **Nothing.** Creating `apps/erp/`, each sprint, each backend step, each commit, push, deployment and production action needs its own approval |

Labels follow ADR-0009: [I] verified in code, [Doc] from a document, [P] proposal, [Open] owner decision needed.

## 1. Goal

Turn v1.0 into an ordered plan. v1.0 is Wave A (read-only office capability with master maintenance) plus Wave B
(essential transactions) (C2, ADR §4.3). The plan covers the foundation, Wave A and Wave B, their backend dependencies,
and the decisions needed at each point. Phases 7–8 (W2 evidence, Bullet Bricks connection, `erp-v1.0.0`) are listed
only as what follows.

## 2. Starting point (2026-12-25)

| Area | State |
|---|---|
| `apps/erp/` | Does not exist [I] |
| Backend contract | BE-1 and BE-2 deployed in v3.17.0. The snapshot `FactoryFlow360/backend/openapi/openapi.json` has **172 operations** [I] |
| Route classification | 172 routes, each with a Web ERP wave [I] (`app/core/route_classification.py`): **Wave A 55, Wave B 24**, C 63, D 9, none 21. Data only, not enforced |
| Isolation tests | AC-ISO for all 55 Wave A routes with mobile tokens passes (BE-12, deployed). Web tokens (ISO-6) wait for BE-9 |
| Web ERP sign-in | `POST /auth/erp-web/login` is designed (ADR §6.4.3), **not implemented**. It is §B.1 step 8–9 (BE-9, BE-10, BE-16) |
| Transaction integrity | BE-3 to BE-6 not started. O4, O5 and O6 are open |
| Production path (W1b) | 15 ordered steps (ADR §14.4), steps 0–14. Steps 0–1 are owner-gated, and steps 3–5 and 7–14 need releases, scripts or approvals. **Partly done:** BE-13's code (step 2; production `APP_ENVIRONMENT` not confirmed here) and O31's code (step 13; the production keys are still set, approval B not granted) are deployed in v3.17.0 |
| Console patterns | `apps/admin`: React 19, Vite 8, TypeScript, Mantine 9.8.3, TanStack Query 5, React Router 7, React Hook Form + Zod 4, Vitest. 71 tracked files, with an in-memory fake backend for tests |
| Local data | `seed_database.py` and `seed_demo_data.py` build a demo organization locally. The model-registry fix that makes `seed_demo_data.py` work is committed locally (`502587c`), not pushed or released |

## 3. The shape of the plan: two tracks

The Web ERP cannot call the production API until **W1b**, and W1b is a long chain of production steps (ADR §14.4), most of
them owner-run or separately approved. Waiting for W1b before building anything would leave the web work idle for
the longest part of the schedule.

So the plan runs two tracks that meet at W1b:

| Track | Where it runs | What it produces | Who gates it |
|---|---|---|---|
| **L: local development** | The developer machine: `apps/erp` against a local FactoryFlow360 backend and a local database seeded with demo data. Unit and integration tests use an in-memory fake backend, as the Console does | The foundation, Wave A and Wave B, tested locally | Owner approval per sprint; commits on approval |
| **P: production readiness** | FactoryFlow360 releases and owner-run steps on the VPS | Gates W1a, W1b and later W2 | Owner approval per step (C32) |

**Nothing in track L touches production.** The local backend is the developer's own (`http://localhost:8000`, which
the backend's CORS already allows for any localhost port [I]). No production data, credentials or hosts are used.

**Planning decision P-1 (approved 2026-12-25, S8): local development before W1b.** C12 says development and testing use the production
backend with Nityagati Demo. Its purpose is to rule out a *separate deployed* demo backend or database (S2). The
proposal is that it does not forbid the developer's local backend, which is how the Console was built and tested. Under
this proposal, every Web ERP acceptance check that refers to Nityagati Demo (for example "figures match Flutter") is
repeated there after W1b, and local results never replace it.

**Clarification A (S8).** Local development and automated testing use a local backend and synthetic local data. No
separate deployed demo backend or database is created. Local test results do not replace acceptance testing in the
production Nityagati Demo organization, which happens after W1b.

**Clarification B (S8).** The local development CSP allows `http://localhost:8000`. The production CSP allows
`https://api.nityagati.com` and never localhost. The two are verified independently ([development.md](development.md)).

## 4. Sequence at a glance

```text
Decisions D-0 ──► F1 scaffold ─► F2 contract ─► F3 auth ─► F4 shell ─► F5 CI
                                               ▲
Backend  BW-1 (step 8: BE-9/BE-16, local) ─────┤
         BW-2 (step 9: BE-10, local) ──────────┘──► local end-to-end sign-in
                                                     │
W1a (O24, O8): Pages project, preview ◄── F4 + F5    ▼
                                         A1 dashboard ─► A2 books ─► A3 outstanding/stock
                                         ─► A4 masters ─► A5 approvals/profile/password ─► A6 CSV
Backend  BT-1..BT-4 (BE-3..BE-6, local) ──────────────────────┐
                                                               ▼
                                         B0 voucher framework ─► B1 sales ─► B2 purchases
                                         ─► B3 receipts ─► B4 payments ─► B5 day close, approval requests

Track P: W1b steps 0–14 (ADR §14.4) ──► Wave A in Nityagati Demo ──► (BT releases) Wave B in Demo ──► W2 ──► W3
```

Sprints run one at a time (FactoryFlow360 `CLAUDE.md`). The arrows show dependencies, not a promise of dates.

## 5. Decisions and when they are needed

| ID | Decision | Recommendation [P] | Needed before |
|---|---|---|---|
| P-1 | Local development before W1b (§3) | **Approved (S8):** allowed; every Demo-based acceptance check repeated after W1b | F1 |
| P-2 | How the web app signs in during local development | **Approved (S8):** (a) only the Web ERP sign-in route, via BW-1 and BW-2 implemented locally first. No mobile-login adapter | F3 |
| P-3 | Whether C33 (privilege checks reviewed) gates the **local** implementation of step 9 or only its release | **Approved (S8):** the production release only | BW-2 |
| O17 | Where the generated types live | **Decided (S8):** in `apps/erp` for v1 (ADR §7.4) | F2 |
| O14 | Token storage | **Decided (S8):** `sessionStorage`, key `nityagati_erp_customer_token` (ADR §6.2) | F3 |
| O18 | 403 for an inactive user or organization | **Decided (S8):** keep 403; end the session and show the inactive screen (ADR §6.5, §11.2) | F3 |
| O11 | Minimum supported screen width | **Decided (S9):** designed for 1280 px, usable at 1024 px, with a "use a wider window" notice below that | F4 |
| O10 | Deployment waits for CI | Yes, once F5 exists | W1a |
| O8 | Build watch path | `apps/erp/*`; verify on the first push that the website and Console projects do not build | First push of `apps/erp` |
| O24 | Deployment trigger and promotion (Web ERP only) | Option 2: `develop` deploys automatically to the Pages project's own preview address; `app.nityagati.com` is updated only from an owner-approved tag | W1a |
| O22 | Interface preview before W1b | Option 2: synthetic fixtures, reusing the test fake backend; marked "Preview: synthetic data"; no API calls; removed at W1b | W1a |
| O9 | Feedback channel and review cadence | A review at the end of each sprint, with feedback recorded in the tracker | W1a |
| O7 | Extra protection for the public address | Not needed while it shows only synthetic data; revisit before W1b (Cloudflare Access, D10) | W1b |
| O3 | Essential transactions | Sales, purchases, receipts and payments (ADR §4.3) | B0 |
| O15 | Printing | HTML print views from API data (ADR §10) | A2 (ledger statement) |
| O4 | Business-date implementation | A backend helper fixed to Asia/Kolkata (ADR §8) | BT-1 |
| O5 | Scope of the future-date rule | Non-owner-tier roles, every dated voucher | BT-2 |
| O6 | Record the token audience in change history | Yes: it costs one column and tells web and mobile edits apart | BT-4 |

## 6. Track L: sprints

Every sprint follows the same rules:
- documentation first;
- implementation;
- `npm ci && npm test && npm run build` in `apps/erp`;
- `apps/admin` and `apps/website` unchanged;
- review, then a commit only with the owner's approval;
- no push without approval (see §8, the risk of a Cloudflare build).

Sizes are relative (S, M, L), not estimates.

### 6.1 Foundation (Phase 3)

| Sprint | Tracker | Scope | Depends | Acceptance | Size |
|---|---|---|---|---|---|
| **F1 Scaffold** | WEB-301, WEB-305 | `apps/erp` with its own `package.json` and lockfile (ADR-0006), the same versions as `apps/admin`. The Console's `app` structure (`api`, `auth` and `layouts` follow in F2–F4). `public/_headers` from the Console (CSP `connect-src https://api.nityagati.com`), and a separate local-development policy (clarification B). `docs/web-erp/` development page | P-1 | Build, test and typecheck pass. Headers verified with `vite preview` and the dev server. Admin and website untouched. **Committed locally 2026-12-25 (not pushed)** | S |
| **F2 Contract and transport** | WEB-302 | Snapshot copied from the backend to `apps/erp/openapi/openapi.json`; `openapi-typescript` types generated and committed. Transport copied from the Console's `client.ts`. Money handled as exact decimal strings (15 responses use strings, ADR §7.3), dates as `YYYY-MM-DD` in IST | F1; O17 | Types compile. A test fails the build if `/platform-admin` or `/organization-provisioning` appears in `src`. Money utilities never use floating point (tests). **Committed locally 2026-12-25 (not pushed)** | M |
| **F3 Authentication and session** | WEB-303 | Web ERP sign-in, `GET /auth/me` on load, global 401 sign-out, the 403 handling in ADR §11.2, `sessionStorage` | F2; P-2; O14; O18; BW-1/BW-2 for local end-to-end | Tests against the fake backend for every row of ADR §11.2. A local end-to-end sign-in once BW-2 exists. No test or code calls `POST /auth/login` | M |
| **F4 Shell** | WEB-304 | Desktop-first layout (C3); navigation from `GET /permissions/me`; organization name from `GET /organization`; "Demo" marker; build identifier; "In development" labels; error boundary; list conventions (URL state, paging, sort) | F3 (built first against a session interface, S9); O11 | Navigation hides what `/permissions/me` denies (the backend still decides). Every page has its own URL. **Committed locally 2026-12-26 (not pushed)** | M |
| **F5 CI** | WEB-306 | GitHub Actions: typecheck, lint, test and build for `apps/erp` and `apps/admin` | F1; O10 | Runs green on a branch push. **Pushing needs approval**, and the first push of `apps/erp` must follow §8 R1. **Committed locally 2026-12-26; verified on Linux in WSL; no linter (separate decision); first GitHub run needs a push** | S |

### 6.2 Wave A (Phase 4)

Built and tested locally against the seeded demo organization, then repeated in Nityagati Demo after W1b. The routes are
the 55 Wave A routes in the classification table.

| Sprint | Tracker | Scope | Depends | Acceptance |
|---|---|---|---|---|
| **A1 Dashboard** | WEB-402 | `/dashboard`, `/dashboard/cash-flow`, `/pending-orders` | F4 | Figures match the Flutter app on the same data |
| **A2 Books and reports** | WEB-403 | Day book, trial balance, profit and loss, balance sheet, cash flow, ledger and ledger statement **print view** | A1; O15 | Figures match Flutter for the same ranges; role access per Appendix A |
| **A3 Outstanding and stock** | WEB-404 | `/outstanding`, the six `/stock/*` reports | A2 | As A2 |
| **A4 Masters** | WEB-405 | Parties, products, units, ledger accounts: list, view, create, edit, delete and restore where the API allows | A3 | Backend validation shown on the form (422 mapping); Flutter sees the same records |
| **A5 Approvals, profile, password** | WEB-406 | `/approval-requests` (view, approve, reject), `GET`/`PUT /organization`, own password | A4 | Per-role behaviour as Appendix A |
| **A6 CSV export** | WEB-407 | CSV of loaded report and list data, with partial exports labelled | A2 | Opens correctly in Excel |

### 6.3 Wave B (Phase 6)

Needs the BT backend work (§7) implemented locally. **Wave B is not used in Nityagati Demo until BE-3 to BE-6 are
released.** The routes are the 24 Wave B routes, subject to O3.

| Sprint | Tracker | Scope | Depends | Acceptance |
|---|---|---|---|---|
| **B0 Voucher framework** | New, proposed WEB-600 | One shared pattern for every voucher:<br>• list, view and entry with keyboard-first line items;<br>• party and product quick search;<br>• the date rule from `/permissions/me`;<br>• the closed-day 409 path with an approval request;<br>• submit disabled until the response arrives, with no automatic retry of a create (BE-8);<br>• reload before editing (BE-7);<br>• the print-view frame | A4; O3; BT-1 | Used unchanged by B1–B4 |
| **B1 Sales** | WEB-601 | Sales list, view, create, edit, delete, invoice print view | B0 | The same `ledger_entries` and `stock_transactions` as the same voucher entered through the mobile app's API path |
| **B2 Purchases** | WEB-602 | As B1 | B1 | As B1 |
| **B3 Receipts** | WEB-603 | As B1, with cash and bank ledgers | B1 | As B1 |
| **B4 Payments** | WEB-604 | As B3 | B3 | As B1 |
| **B5 Day close and approval requests** | WEB-605 | `/day-close` (status, close, reopen); `POST /approval-requests` | B1; BT-1 | Closed-day behaviour matches the backend for each role |

The comparison with Android is repeated in Nityagati Demo before W2 (ADR §14.5).

## 7. Backend work the web tracks need (FactoryFlow360, §B.1)

Each step is a separate FactoryFlow360 sprint: documentation first, local tests on disposable databases, review, a
commit on approval, and a **release only with its own approval** in the W1b order.

| Item | §B.1 step | Content | Needed by (local) | Production timing |
|---|---|---|---|---|
| **BW-1** | 8 | BE-9 part B and BE-16: audiences, decode change, transition cut-off, token-type enforcement by route class, Platform Staff audience | F3 end-to-end | W1b step 5 |
| **BW-2** | 9 | BE-10, BE-17 part 2 and BE-9 part C: allow-list, staff permission, histories, sign-in events, privileges; **`POST /auth/erp-web/login`**; per-request web checks, failing closed | F3 end-to-end | W1b step 5 (after C33) |
| BT-1 | Phase 5 | BE-3 IST business date (O4) | B0 | Before Wave B in Demo |
| BT-2 | Phase 5 | BE-4 no future dates for non-owner-tier roles (O5) | B0 | Before Wave B in Demo |
| BT-3 | Phase 5 | BE-5 numbering under concurrency | B1 | Before Wave B in Demo |
| BT-4 | Phase 5 | BE-6 actor columns and change history (O6) | B1 | Before W2 |

BW-1 and BW-2 come first because the web app has no way to sign in locally without them (P-2). Every behaviour-changing
release passes AC-FLT and the OpenAPI comparison.

**Local sign-in needs the local demo organization in the local allow-list.** How the local setup adds it (a local seed
step, or the grant flow run against the local database) is designed and reviewed in BW-2. C30 governs the production
scripts, which only the owner runs. Nothing local touches them.

## 8. Risks specific to the web work

| ID | Risk | Mitigation |
|---|---|---|
| R1 | **The first push containing `apps/erp` could trigger a Cloudflare Pages build** of the website or Console. The website deploys automatically on push (AGENTS.md) | Before that push: confirm the website and Console watch paths in the Cloudflare dashboard (O8). Push only with approval. **Update 2026-12-26:** the recorded settings are `apps/website/*` plus root files (website) and `apps/admin/*` (Console). Neither covers `apps/erp/`, `.github/` or `docs/`; re-read the dashboards before the first push |
| R2 | W1b takes much longer than the local work, leaving finished screens unused in production | Accepted: track L is built to wait. The preview (O22) lets the owner review screens before W1b |
| R3 | Local results differ from Nityagati Demo: different data, configuration or timezone | Every Demo acceptance check is repeated after W1b (P-1). The local database timezone is recorded |
| R4 | Money parsed as floating point gives wrong figures | Exact decimal handling from F2, with tests; the web app never calculates balances (ADR §10) |
| R5 | Generated types drift from the backend | The snapshot is copied from the committed backend snapshot; CI type-checks; FLT-2 guards the backend side |
| R6 | Web ERP code diverges from the Console's patterns | F1 copies the Console's structure; shared code is extracted only under ADR-0001, after real duplication |
| R7 | A Flutter-only rule is missed, so the web app allows what Android blocks | Before each Wave B sprint, compare the Flutter screen's validations with the backend's. A rule found only in Flutter moves to the backend first (ADR §8) |

## 9. What follows v1.0 development

These are not planned in detail here:
- Phase 7: W2 evidence (WEB-701 to WEB-710).
- Phase 8: W2 approval, Bullet Bricks connection, pilot (O12) and `erp-v1.0.0` (WEB-801 to WEB-804).
- Phase 9: Waves C and D.

## 10. First step

**Approved 2026-12-25 (S8):** P-1, P-2, P-3, O14, O17 and O18 were decided, and sprint **F1** (scaffold and headers) was
authorized, local only. F1 is recorded in the tracker (WEB-301, WEB-305) and in [development.md](development.md).

Every later sprint and backend step is proposed separately, with its own scope and approval.
