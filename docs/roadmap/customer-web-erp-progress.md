# Customer Web ERP — progress tracker

**This is the durable source of truth for Customer Web ERP progress.** It is written so that a new Claude (or other
assistant) session can resume the work without earlier conversation history.

- **Decisions** live in [ADR-0009](../decisions/0009-customer-web-erp-v1.md). This tracker summarizes them and records
  progress, evidence, risks and handoffs. If the two disagree, the ADR wins for decisions and this tracker wins for
  progress; fix the other document in the same session.
- **Last updated:** 2026-12-26 (session 19: first push of the Web ERP foundation, `16ab6fe..77dd310`; first CI run
  passed; no Cloudflare deployment, owner-reported). Before that: 2026-12-26 (session 18: F5 review findings; CI
  concurrency corrected and Console test reliability investigated; committed as `77dd310`). Before that: 2026-12-26 (session 17: sprint F5, the CI workflow, reviewed and committed
  locally). Before that:
  2026-12-25 (session 16: sprint F4, the application shell, implemented locally; uncommitted; O11
  decided, S9). Before that: 2026-12-25 (session 15: sprint F2, the generated API types and transport, implemented locally;
  uncommitted). Before that: 2026-12-25 (session 14: WEB-007 plan approved (S8); sprint F1, the `apps/erp` foundation, implemented
  locally, uncommitted). Before that: 2026-12-25 (session 13, documentation only: WEB-007 started; draft development plan
  `docs/web-erp/development-plan.md` written for owner review). Before that: 2026-12-25 (session 12, documentation only: RR-8 part d, the synthetic-data backup and restore
  test, recorded as PASS (owner-reported); RR-8 not yet marked Met; O31 closure still open). Before that: 2026-12-20 (session 11, documentation only: Bullet Bricks Flutter pilot recorded as a separate
  milestone; O31 release deployed (owner-confirmed), closure open with rollback readiness as a
  formal closure condition; ADR-0009 O24 wording corrected; Web ERP foundation and development
  planning added as the next product-development workstream, WEB-007). Before that: 2026-12-18 (session 10: O31 committed, FactoryFlow360 `427585a` and nityagati-web `9c89a94`, and
  both repositories pushed to `origin/develop`; not released; session 9: independent review of the O31 retirement (pass
  with findings) and the authorized corrections; session 8: O31 decided (C37), shared-key routes retired in local,
  uncommitted code. §B.1 steps 1–5 are committed to FactoryFlow360's `develop` and pushed; not released).
- **Overall state:** **Gate W0 accepted on 2026-12-10** (ADR-0009 fifth revision, approval S6, qualifications Q1–Q4 in
  ADR §14.2). **W0 is architecture approval only**: no implementation, release, migration, privilege change, production
  query, script, account, reset, drill or deployment is authorized by it. Backend implementation waits for the owner's
  separate authorization; its order is §B.1. `apps/erp/` does not exist. **O24 is open: no Web ERP deployment or
  production promotion is authorized.** O24 covers only `apps/erp` at `app.nityagati.com`; backend releases follow
  FactoryFlow360 `production_deployment.md` §32 with their own approvals (owner, 2026-12-20).
- **Objective (unchanged):** the customer Web ERP at `app.nityagati.com`, in `nityagati-web/apps/erp/`. The Bullet Bricks
  Flutter pilot of 2026-12-20 is a separate milestone and does not complete any Web ERP phase, task or gate.
- **Production release state (2026-12-20):** `v3.17.0-shared-key-retirement` (`58018a6`), with steps 1–5 and O31, is
  **deployed** (owner-confirmed). **O31 release closure is open**; rollback readiness is a formal closure condition (owner,
  2026-12-20; RK-38). Wording such as "not released" in older dated entries describes the state at that time.
  Authoritative record: FactoryFlow360 `docs/ops/o31_release_plan.md` §13–§14.
- **Implementation progress:** §B.1 steps 1–5 (BE-2, BE-1, BE-13, route classification, BE-12 Wave A) are
  **implemented, tested, reviewed and committed to FactoryFlow360's local `develop`** (2026-12-10, owner-approved
  six-commit split: `d064177` (BE-2), `9e864df` (BE-1), `1bc07f2` (BE-13), `e9c5257` (route classification), `16ac8a9`
  (BE-12 Wave A), `d80cfab` (docs)). **Pushed to `origin/develop` on 2026-12-18; deployed in v3.17.0.** Step 12 (O31) was
  authorized by C37 and is implemented, committed and pushed (`427585a`, 2026-12-18; deployed in v3.17.0)
  (WEB-220). Steps 6 to
  11 and 13 onwards are not authorized. Evidence: FactoryFlow360 `docs/backend/web_erp_backend_readiness.md`; ADR-0009
  §22.

## How to use this tracker

**At the start of every session**

1. Read §F (Session handoff) first, then §B (Phases) and the open items in §D and §E.
2. Run the commands in §F.3 and compare the repository heads with the last handoff entry.
3. Check §G.3 (compatibility log) and the FactoryFlow360 and nityagati-workforce history since the last recorded
   commits for changes that could affect the Web ERP.
4. Do not repeat tasks marked **Completed**. Resume the task marked **In Progress**.

**At the end of every session**

1. Update the status, evidence and risks of every task touched (§C).
2. Add a new entry at the top of §F.2 with all the required fields.
3. Record new decisions or questions in §D, new risks in §E, and Flutter/backend changes in §G.3.
4. Run `git diff --check` on changed documents.

**Rules for every session** (owner instructions, 2026-12-09)

1. Inspect repository files and documentation before changing anything.
2. Never invent implementation status or claim a test passed without evidence. Record evidence as: what was run, where,
   against which commit, and the result.
3. Without explicit owner approval, do not modify backend code, Flutter code, database schemas, VPS configuration, the
   production database, user accounts, Cloudflare, DNS or deployment settings, and do not change production CORS or
   other infrastructure. Every production query, including read-only ones, needs approval.
4. Do not commit or push without explicit approval.
5. Do not create or modify demo transactions or demo accounts unless the owner asks for it in that session.
6. No implementation without the owner's separate authorization. Gate W0 (accepted 2026-12-10) is architecture approval
   only.
7. Preserve existing decisions unless the owner explicitly changes them. Record a decision as confirmed only with its
   exact approval (ADR-0009 §2). Do not treat earlier wording as approval of something the owner has not approved.
8. Keep this tracker updated whenever approved work progresses.
9. If a decision needs owner input, stop and ask. Do not guess.
10. Never record secrets, passwords, tokens, environment-file contents, personal mobile numbers, client IP addresses,
    full internal organization IDs or Bullet Bricks business figures in this repository.
11. Approval to use Nityagati Demo is not approval for uncontrolled production experimentation or any Bullet Bricks
    access (C17).
12. Never run a reset or the restore drill, and never modify the reset functionality, without the owner's explicit
    approval for that step.
13. Production VPS access for Claude is read-only, through `ssh nityagati-claude` as `claudeops`, within the owner's
    boundaries (no sudo, no Docker, no permission changes, no restarts, no configuration changes). If a task needs more
    access, explain and wait.
14. Only the owner, as `mukesh`, runs the permission-grant and reset-protection scripts. Claude never runs them and never
    asks for, reads or stores the credentials they use (C30; ADR §13.10).
15. W0 is architecture approval only (C32). Every implementation step, release, migration, privilege change, script,
    account, reset, restore drill and deployment needs its own authorization.
16. Documentation maintenance (owner, 2026-12-10): this tracker and ADR-0009 are updated as part of authorized work
    without separate approval, to record progress, test evidence, findings and decisions. A documentation change that
    would alter an agreed decision, product policy, security boundary or approval gate still needs the owner.

**Status values**

- Tasks: **Not Started**, **In Progress**, **Blocked** (blocker named), **Completed** (evidence recorded).
- Capabilities in [status.md](../project/status.md) keep the repository vocabulary from `AGENTS.md` (Verified,
  Implemented (unverified), Partial, Planned, Blocked, Unknown, Deferred).
- Priorities: **P0** blocks the next gate; **P1** needed for v1.0; **P2** after v1.0 or optional.

---

## A. Project overview

### A.1 Goal and scope

- **Goal:** a customer-facing web application at `https://app.nityagati.com` that will, in the long term, provide
  complete ERP functionality (C1), as another interface to the same ERP the Flutter app uses.
- **First release (v1.0):** balanced (C2): read-only office capability (Wave A) plus essential transactions (Wave B).
  Which transactions are "essential" is open (O3).
- **Users:** OWNER, ADMIN, MANAGER, ACCOUNTANT, SUPERVISOR. WORKER accounts have no Web ERP access (C4) and lose ERP
  access on mobile outside the Workforce app's routes (C20); the Workforce app keeps working (C14).
- **Repositories:** `nityagati-web` (`apps/erp`, documentation, this tracker); `FactoryFlow360` (backend changes, the
  Flutter app, platform decision log); `nityagati-workforce` (regression checks only).

### A.2 Confirmed owner decisions

Full text and approval sources in ADR-0009 §2. S1 = owner instruction "Update ADR-0009…", 2026-12-09 (15:16 UTC);
S2 = owner instruction "ADR-0009 Revision and Long-Term Progress Tracker"; S3 = owner review of the second revision;
S4 = owner review of the third revision (all 2026-12-09); S5 = owner review of the fourth revision (2026-12-10); S6 = owner
acceptance of the fifth revision as gate W0 (2026-12-10).

| # | Decision (short) | Source |
|---|---|---|
| C1 | Long term: complete ERP functionality | S1 |
| C2 | v1.0 balanced: read-only office capability plus essential transactions | S1 |
| C3 | Independent desktop-first web UI; Flutter UI not copied; backend, rules and data shared | S1 |
| C4 | Roles OWNER, ADMIN, MANAGER, ACCOUNTANT, SUPERVISOR; **no WORKER access** | S1 |
| C5 | GST, Excel/Tally import, multiple organizations per user: deferred, not excluded | S1 |
| C6 | Separate React + Vite + TypeScript app in `apps/erp`, existing FastAPI backend | S1 |
| C7 | **Withdrawn.** Automatic deployment of every `develop` push is not approved; see O24 | S4 item 7 |
| C8 | Owner reviews the live interface continuously and gives feedback | S1 |
| C9 | Initial development and testing with a demo organization and demo account | S1 |
| C10 | After explicit safety verification and approval, connect to the existing Bullet Bricks production organization and database; no duplicate Bullet Bricks database | S1 |
| C11 | Before Bullet Bricks: verify isolation, role authorization, transaction integrity, Flutter regression, audit history, backup/recovery | S1 |
| C12 | Existing production backend and database, existing **Nityagati Demo** organization (synthetic data only); Bullet Bricks untouched; **no separate demo backend, database, VPS or deployment** | S2; S3; S4 |
| C13 | Database-backed organization allow-list, checked before token issuance and on every Web ERP request; **default deny** (decides O1) | S3; S4 |
| C14 | WORKER excluded from the Web ERP; the Workforce app's required functionality preserved; route-by-route matrix | S3; S4 |
| C15 | CORS is a browser-origin restriction, not authorization; backend authorization is the boundary | S3; S4 |
| C16 | Verified restore drill into a temporary database before W1b | S3; S4 |
| C17 | Demo approval does not authorize uncontrolled production experimentation or Bullet Bricks access | S3; S4 |
| C18 | Explicit acceptance criteria for isolation, Web ERP route authorization, Flutter regression and Bullet Bricks unchanged | S3; S4 |
| C19 | Explicit, distinct Web ERP and mobile token audiences; permitted token types and roles for every route; no cross-use of mobile-only and Web ERP-only routes; allow-list and role checked on every Web ERP request | S4 item 1 |
| C20 | WORKER over-permission is a security issue: remediation plan before W1b; Workforce functionality preserved; unnecessary ERP permissions removed; not deferred | S4 item 2 |
| C21 | `MANAGE_ORGANIZATION_WEB_ACCESS` required to grant or revoke access; append-only history protected from application credentials | S4 item 3 |
| C22 | Six-account demo matrix approved as design; dedicated test identities and controlled numbers only; no accounts yet | S4 item 4 |
| C23 | Access prevention, automated isolation tests and operational audit evidence are primary; fingerprints supplementary | S4 item 5 |
| C24 | Every reset explicitly identifies its target organization; a hard safeguard prevents resetting Bullet Bricks | S4 item 5 |
| C25 | Restore-drill plan (isolation, credentials, storage, network exposure, resource impact, cleanup) documented before execution; no risk to live production | S4 item 8 |
| C26 | O2, O20, O21, O23, the O25 plan and the restore-drill approach approved in principle; final with W0 | S5 |
| C27 | Platform routes have their own audience or equivalent boundary; tokens without an audience accepted only on permitted mobile routes during the 24-hour transition; Web ERP and platform endpoints reject them and wrong audiences | S5 item 1 |
| C28 | Runtime role neither superuser nor owner; runtime, migration and platform-administration privileges separated and documented; runtime role demonstrably cannot alter or delete audit history; coordinated with the privilege-separation work | S5 item 2 |
| C29 | O26 stays open; replacement procedure (controlled reset, recovery, Workforce) documented before Bullet Bricks' self-service reset is removed; protection covers reset and deletion | S5 item 3 |
| C30 | Only the owner, as `mukesh`, runs the permission-grant and reset-protection scripts; Claude never runs them or obtains their credentials (decides O29) | S5 item 4 |
| C31 | Drill: read-only B2 key, separate Compose project, internal-only network, no published ports; exact directory, ownership, permissions, cleanup verification and limits (decides O30) | S5 item 5 |
| C32 | W0 accepted; architecture approval only; backend implementation waits for separate authorization | S6 |
| C33 | Database role model is the target design; production privileges unverified; the three read-only checks are reviewed before any privilege change | S6 Q1 |
| C34 | Default-protected reset model with Nityagati Demo resettable accepted in principle; O26 open; no removal of Bullet Bricks' reset and no production protection change until the replacement procedure is separately approved | S6 Q2 |
| C35 | O31 open; investigate the five shared-key routes; do not unset production keys until usage is established; resolve before W1b completes | S6 Q3 |
| C36 | Restore-drill plan accepted; execution unauthorized; RK-32 resolved (Stage 23 containers, volumes, networks verified) before any drill | S6 Q4 |
| C37 | O31 decided: retire all five shared-key routes; OWNER self-service reset and Console provisioning stay; script workflow retired; deletion service dormant; C34 means the OWNER's own-organization reset; local implementation authorized; commit, release and production key removal need separate approval | S7 (owner, 2026-12-18) |

### A.3 Architecture and deployment direction

- `apps/erp`: React 19 + Vite + TypeScript, React Router, TanStack Query, React Hook Form + Zod, Mantine 9; independent
  install (ADR-0006); patterns copied from `apps/admin` (no `packages/` in v1, proposed).
- API: the same customer endpoints as Flutter at `https://api.nityagati.com`; generated TypeScript types from a
  committed OpenAPI snapshot (proposed pipeline, ADR-0009 §7).
- **Token audiences (C19; ADR §6.4.3):** `nityagati-erp-mobile` from `POST /auth/login`; `nityagati-erp-web` from a new
  Web ERP sign-in, issued only to the five web roles in allow-listed organizations. Every route has a class (Mobile and
  Web, Mobile only, Web only, Platform, Public); tokens without `aud` accepted as mobile only until a cut-off.
- **Platform audience (C27; ADR §6.4.3):** Platform Staff tokens gain `aud` `nityagati-platform-staff` on top of their
  separate secret and `scope`; the two shared API-key mechanisms are under review (O31).
- **Database roles (C28; ADR §13.9):** runtime `factoryflow_app` (not superuser, not owner); migrations and owner-run
  scripts through `factoryflow_migrator` → `factoryflow_owner`; administration through `factoryflow` by the owner only.
- **Allow-list (C13, C21; ADR §13.1):** current-state table plus append-only history; changes need
  `MANAGE_ORGANIZATION_WEB_ACCESS`, granted only by an owner-run script; durable Web ERP sign-in events.
- **WORKER remediation (C20; ADR §6.4.4):** WORKER mobile tokens limited to `GET /auth/me` and the four Workforce
  routes, after an observe period.
- **Reset safeguards (C24; ADR §13.4):** reset protection for Bullet Bricks (application cannot remove it), explicit
  organization ID and name on every reset, durable reset record, coverage of all business tables.
- Session: customer JWT (24 h), stored in `sessionStorage` (proposed).
- Hosting: Cloudflare Pages at `app.nityagati.com` (proposed); **deployment trigger and promotion undecided (O24)**.
- Data: one production backend and database (C12, C17). Nityagati Demo for development; Bullet Bricks after gate W2.
- Gates: W0 (ADR accepted) → W1a (O24 decided; pipeline; no API access) → W1b (13 ordered steps, CORS last) → W2
  (Production Safety Gate, Bullet Bricks) → W3 (`erp-v1.0.0`). Details: ADR-0009 §14.

### A.4 Exclusions and deferrals

- Deferred (C5): GST on transactions; Excel/Tally import; multiple organizations per user.
- Deferred (proposed): organization data reset and tools on the web; Wave D user and worker-login management;
  backend PDFs and WhatsApp/email sharing; `.xlsx` and backend exports; refresh tokens and server-side sign-out;
  optimistic concurrency; backend idempotency; durable audit of masters and settings; extraction to `packages/`;
  single-organization restore.
- Excluded: WORKER access to the Web ERP (C4); a WORKER restriction that breaks the Workforce app (C14); copying the
  Flutter UI (C3); a separate demo environment (C12); a duplicate Bullet Bricks database (C10); CORS as access control
  (C15); personal or customer numbers for demo accounts (C22).

---

## B. Phases and milestones

| Phase | Name | Exit milestone | State |
|---|---|---|---|
| 0 | ADR finalization and decisions | **W0**: ADR-0009 accepted, including the final designs of O2, O20, O21, O23, the O25 plan and the restore-drill plan | **Completed** (W0 accepted 2026-12-10, S6) |
| 1 | Backend contract readiness | BE-1 and BE-2 released; generated types usable | **In Progress**: BE-1 and BE-2 deployed in v3.17.0; generated types wait for `apps/erp` (WEB-302) |
| 2 | Shared-production security, authorization and recovery readiness | ADR §14.4 steps 0–13 complete with evidence (privilege re-verification; drill; BE-13; replacement procedure approved, BE-15/BE-11/BE-17 with Bullet Bricks protected; BE-14; BE-9/BE-10/BE-16; AC-ISO Wave A; demo identities; evidence baseline; permission granted; Demo enabled; production checks; nginx limit; O31 resolved) | **In Progress**: BE-13, the route classification table and BE-12 (Wave A, customer tokens) and the O31 retirement (step 12, C37) deployed in v3.17.0; **O31 release closure open** (RK-38); everything else not authorized |
| 3 | Web ERP foundation, shell and deployment pipeline | **W1a**: O24 decided; deployment working; no API access | Not Started |
| 4 | Demo connection and Wave A (dashboard, books, reports, masters) | **W1b** passed (CORS last); Wave A usable in Nityagati Demo | Not Started |
| 5 | Transaction integrity (backend) | BE-3 to BE-6 released; AC-FLT passed | Not Started |
| 6 | Essential transactions (Wave B) | Wave B usable in Nityagati Demo with print views | Not Started |
| 7 | Testing, hardening and production safety verification | All W2 evidence recorded | Not Started |
| 8 | Controlled Bullet Bricks connection and v1.0 release | **W2** approved and connected; pilot; **W3** `erp-v1.0.0` | Not Started |
| 9 | Additional ERP functionality (Waves C and D) and deferred items | Per later plan | Not Started |

Order notes:

- Phases 1 and 2 can run in parallel with Phase 3; Phase 3 needs Phase 1 for generated types and O24 for deployment.
- Phase 4 needs Phase 2 and Phase 3. Within W1b the steps run in the ADR §14.4 order; the production CORS change is
  the **last** step.
- Phase 5 can start after its separate authorization and run in parallel with Phases 3–4; Phase 6 needs Phase 5.
- Phase 9 starts after v1.0 unless the owner reprioritizes.

### B.1 Backend implementation sequence (BE-1 to BE-17) [P; each step separately authorized]

**Rules for every step**

- One sprint at a time (FactoryFlow360 `CLAUDE.md`): documentation first, implementation, tests on local disposable
  databases, review, then a commit only with the owner's approval.
- Every production release, migration, privilege apply or verify, configuration change and owner-run script needs its
  own approval. W0 authorizes none of them (C32).
- Every step that changes runtime behaviour passes AC-FLT-1 to 3 and the OpenAPI comparison (FLT-2).
- Defects found along the way become separate, recorded items; they are not fixed silently.

**Step 0 — owner prerequisites (no code)**

| Prerequisite | Task | Unblocks |
|---|---|---|
| Three read-only privilege checks run and reviewed (AC-DB-1, C33) | WEB-218 | Any database privilege change (steps 6, 9) |
| Stage 23 containers, volumes and networks verified (C36) | WEB-222 | Any restore drill |
| Shared-key usage established (C35) | WEB-221 | Step 12 |
| Source of the six controlled demo numbers (O20) | WEB-205 | Demo identities |
| Replacement recovery procedure reviewed and approved (O26, C34) | WEB-219 | Step 6's production release |

**Contract and safety foundations (no runtime behaviour change)**

| Step | Items | Content | Depends on | Acceptance | Production |
|---|---|---|---|---|---|
| 1 | BE-2 | OpenAPI export script; baseline snapshot of the current API | Authorization | Runs without server or database; deterministic; baseline committed; FLT-2 comparison works | None (script only) |
| 2 | BE-1 | Response documentation for the 11 JSON routes (the other 8 of the original 19 already documented `204 No Content`), through `responses=` so bodies stay unchanged | Step 1 | FLT-1, FLT-2 (only additive changes against the baseline), FLT-3; response bodies unchanged in tests | Release with approval |
| 3 | BE-13 | `APP_ENVIRONMENT` guard in the destructive scripts (unset means refuse); `CLAUDE.md` and `.env.example` updated | Authorization | Scripts refuse when unset or `production`; run when `local` or `test` | None needed (unset already refuses) |
| 4 | BE-9 part A | Route class table (class and WORKER-permitted flag for every route) and completeness test; Appendix A generated from it | Authorization | AUTH-4; table matches Appendix A | No enforcement yet |
| 5 | BE-12 (Wave A, mobile tokens) | Cross-organization tests for every Wave A route | Step 4 | ISO-1 to 5 and ISO-7 for Wave A | None (tests only) |

**Progress of steps 1–5 (2026-12-10): implemented, tested, reviewed and committed locally (`d064177` (BE-2), `9e864df` (BE-1), `1bc07f2` (BE-13), `e9c5257` (route classification), `16ac8a9` (BE-12 Wave A), `d80cfab` (docs)); not pushed, not released.** **Update 2026-12-18: pushed to
`origin/develop`; not released.** **Update 2026-12-20: deployed in v3.17.0 (owner-confirmed).**

| Step | Result | Evidence |
|---|---|---|
| 1 BE-2 | Export deterministic; baseline `backend/openapi/baseline/openapi-fd896cb.json`, snapshot `backend/openapi/openapi.json`; baseline to current: **0 breaking, 11 additive**; identical output under FastAPI 0.138.1 and 0.136.3 | ADR §22.1; FactoryFlow360 `docs/backend/openapi_contract.md` |
| 2 BE-1 | 11 routes documented with `responses=` (not `response_model=`, which changed JSON: Decimal `100` to `100.0`, dropped fields); contract tests validate real responses | ADR §22.2 |
| 3 BE-13 | Four scripts guarded; fail closed; 50 tests including Bash and Windows PowerShell; legacy SQL files not guardable; pre-existing `reset_database.ps1` parse defect fixed | ADR §22.5 |
| 4 BE-9 part A | 177 routes classified as Appendix A; data only, not enforced; 363 tests | ADR §22.3 |
| 5 BE-12 | All 55 Wave A routes covered; ISO-1 to 5 and ISO-7 pass; no cross-organization defect found; ISO-6, other roles and Waves B–D not yet covered | ADR §22.4 |
| All | Full backend suite: before 2046 passed / 579 skipped / 0 failed; after steps 1–5 2579 passed; **after review corrections 2586 passed / 579 skipped / 0 failed**. New suites under FastAPI 0.136.3: 433 passed, 0 skipped; isolation 107 passed | ADR §22.0 |

**Reset safety**

| Step | Items | Content | Depends on | Acceptance | Production |
|---|---|---|---|---|---|
| 6 | BE-11, BE-15, BE-17 part 1 | One migration: reset coverage of the six adjustment tables and the coverage guard; default-protected reset eligibility (a row marks an organization resettable, permanently or with an expiry; absence = protected); explicit organization ID and name; deletion protection; `organization_reset_events`; privilege-script and verify updates; owner-only eligibility script; coordinated Flutter reset-page change | Step 3; local work after authorization | RST-1 to 13; DB-2, DB-3, DB-5; FLT-1 to 5 | **Release only after** the replacement procedure is approved (C34) and the privilege checks are reviewed (C33). On release every organization, including Bullet Bricks, stops being resettable; Nityagati Demo is then marked resettable by the owner's script |

**WORKER and tokens**

| Step | Items | Content | Depends on | Acceptance | Production |
|---|---|---|---|---|---|
| 7 | BE-14 observe | Log WORKER-token requests to routes outside the Workforce set (route, organization, time); refuse nothing | Step 4; WORKER membership counts (owner read-only query, separately approved) | Logging test; no refusals; FLT | Release, then 7-day observation |
| 8 | BE-9 part B, BE-16 | Mobile audience on `/auth/login`; Platform Staff audience; decode change; configurable cut-off for tokens without an audience; token-type enforcement by route class; origin binding on `/auth/login` | Step 4 | AUTH-4, AUTH-5 (mobile part), AUTH-7, AUTH-8, AUTH-11, AUTH-12; FLT-4 (no change for mobile tokens); FLT-6 | Release; cut-off set at release; Console staff sign in once more |
| 9 | BE-10, BE-17 part 2, BE-9 part C | Allow-list, staff-permission, history and sign-in-event tables with privileges; `web-erp-access` routes gated by `MANAGE_ORGANIZATION_WEB_ACCESS`; owner-only grant script; Web ERP sign-in; per-request web checks, fail closed | Step 8; privilege checks reviewed (C33) | AUTH-1, 2, 3, 5 (web part), 6, 9, 10; DB-2 to 5; FLT | Release, migration, privilege apply and verify, each approved; tables empty (default deny) |
| 10 | BE-14 enforce | Central WORKER rule using the route table | Step 7 observation reviewed; owner role decisions | WRK-1 to 5; FLT-4 shows only the intended WORKER changes | Release with approval |
| 11 | BE-12 (Wave A, web tokens) | Isolation tests repeated with Web ERP tokens | Step 9 | ISO-6, ISO-7 | None (tests only) |
| 12 | O31 resolution | Retire the shared-key routes, or replace them with Platform Staff routes and a specific permission | WEB-221; O31 decision | Route table and tests updated; AUTH-4; documentation updated | Release with approval. Retiring routes is an exception to ADR §21 ("no route removed"), approved by C37 (2026-12-18). **Before W1b completes (C35)** |

After step 12, the remaining W1b steps are owner operations, not backend code (ADR §14.4): restore drill (after RK-32
and its own approval), demo identities, permission grant, Nityagati Demo enabled, production checks, nginx limit, CORS
last.

**Phase 5 integrity work (Wave B and W2; may start after authorization, in parallel with Phases 3–4)**

| Step | Items | Depends on | Acceptance |
|---|---|---|---|
| 13 | BE-3 IST business date | O4 | 00:00–05:30 IST tests; FLT |
| 14 | BE-4 no future dates for non-owner-tier roles | Step 13; O5 | Per-role tests; FLT |
| 15 | BE-5 numbering under concurrency | Authorization | Concurrent saves: distinct numbers, no 500 |
| 16 | BE-6 actor columns and change history | O6 | Actors recorded; history survives a delete; FLT |

BE-7 (last write wins) is documented as a v1 limit with step 16. BE-8 (double submission) is handled in `apps/erp`; no
backend step.

---

## C. Task tracking

Format for every task: status, priority, dependencies, relevant files/APIs, acceptance criteria, verification evidence,
and outstanding risks or decisions. "—" means none yet. Acceptance-criteria IDs (AC-…) refer to ADR-0009 §15.

### Phase 0 — ADR finalization and decisions

**WEB-001 · Draft and revise ADR-0009** — Status: **Completed** · Priority: P0 · Depends: —
- Files: `docs/decisions/0009-customer-web-erp-v1.md` (untracked until 2026-12-18; committed in nityagati-web `9c89a94`
  and pushed to `origin/develop` on 2026-12-18).
- Acceptance: the owner explicitly accepts W0 (WEB-004), or requests changes that are applied. Met: accepted 2026-12-10
  (S6); the acceptance record and qualifications Q1–Q4 are in ADR §14.2.
- Evidence: fifth revision on 2026-12-10 (session 4) applies the owner's five clarifications (S5): C26–C31; platform
  authentication and a platform audience, with a token acceptance table (§6.4.3); database roles and privileges with an
  owner-run read-only re-verification and the AC-DB demonstration (§13.9); script execution boundary (§13.10); reset
  replacement procedure and Workforce recovery (§13.4.3–13.4.4); exact drill specification (§13.8); W0 checklist
  (§14.2); W1b steps 0–14; BE-16, BE-17; O29 and O30 decided; O31, O32 opened; Appendix A names each platform
  credential. Session 3 (2026-12-09) applied the owner's eight final corrections (S4):
  C7 withdrawn and O24 opened; C19–C25 recorded; token audiences and route classes (§6.4.3); WORKER remediation plan
  (§6.4.4); `MANAGE_ORGANIZATION_WEB_ACCESS`, privileges and append-only histories (§13.1); demo identities (§13.2);
  reset investigation and safeguards (§13.4); primary and supplementary Bullet Bricks evidence (§13.7); restore-drill
  plan (§13.8); revised gates (§14); AC-WRK added and other criteria extended (§15); Appendix A regenerated with token
  types and mobile and web roles. `git diff --check` clean. Awaiting W0.
- Risks/decisions: §D.2.

**WEB-002 · Read-only isolation and shared-production risk assessment** — Status: **Completed** · Priority: P0 ·
Depends: —
- Files/APIs: FactoryFlow360 `backend/app/`, `backend/tests/`, `backend/scripts/`, `backend/migrations/versions/`,
  `frontend/lib/` (WORKER handling, reset screens); nityagati-workforce `lib/`; production VPS (read-only).
- Acceptance: every area requested by the owner assessed with code evidence; verified facts, assumptions and gaps
  separated; blockers named.
- Evidence: session 1: static scans at FactoryFlow360 `fd896cb` (F-01 to F-19). Session 2: route introspection (177
  routes), reset table coverage, Workforce API usage at `c761c6b`, python-jose `aud` behaviour (F-10 to F-21,
  Appendix A). Session 3: reset investigation for O26 (entry points, affected tables, audit trail, recovery; F-22,
  F-23); read-only VPS inspection as `claudeops`: production checkout `4d85c94` (`v3.16.0-db-role-separation`, no
  backend or frontend difference from `fd896cb`), Compose structure, host capacity (1 vCPU, about 3.9 GB memory, 43 GB
  free disk), file permissions. Session 4: platform authentication code (`dependencies/platform_staff.py`,
  `platform_admin.py`, `organization_provisioning.py`, `core/security.py`); `verify_db_privileges.sql` (read-only
  transaction); worker re-enrolment after reset (`worker_service.py`); read-only VPS checks (no
  `/var/tmp/ff360-restore-rehearsal-*` left; `/home/mukesh` mode 750; cgroup v2; AWS CLI and `openssl` present, `rclone`
  and `b2` absent; Compose variable names `APP_DB_USER`, `MIGRATOR_DB_USER`). **No tests were run.** No reset was run or
  modified. No database, Docker, environment file or backup was accessed.
- Risks/decisions: blockers F-10, F-21, F-22 → WEB-201, WEB-202, WEB-213, WEB-214.

**WEB-003 · Owner answers to the open decisions** — Status: **In Progress** · Priority: P0 · Depends: WEB-001
- W0 checklist accepted (S6).
- Still open: before Phase 2 work: O26 (and approval of the replacement procedure), O27, O28, O31, O32 and the O20 number
  source. Before Phase 3: O8, O10, O14, O17,
  O22, **O24**. Before Phase 6: O3, O4, O5, O15. Others can wait (§D.2).
- Acceptance: each answer recorded in §D and, where it changes the ADR, in ADR-0009.
- Evidence: O1 decided (C13). O2, O21, O23 and the O25 plan accepted at W0 as target design; O20 design accepted (number
  source open); drill plan accepted, execution unauthorized (S6). O29 decided (C30); O30 decided (C31).

**WEB-004 · ADR-0009 acceptance (gate W0)** — Status: **Completed** · Priority: P0 · Depends: WEB-001
- Acceptance: the owner explicitly accepts W0 against the ADR §14.2 checklist; each item recorded as accepted, amended
  or deferred; the ADR status line changes to Accepted with the date.
- Evidence: owner acceptance on 2026-12-10 (S6): W0-1 to W0-14 accepted with qualifications Q1 (privileges unverified;
  checks reviewed before any change), Q2 (O26 open; no production reset change until the replacement procedure is
  approved), Q3 (O31 open; investigate; no key unset), Q4 (drill execution unauthorized; RK-32 first). Recorded in ADR
  status, §2 (S6, C32–C36) and §14.2. W0 is architecture approval only.

**WEB-005 · Documentation updates on acceptance** — Status: **Not Started** · Priority: P1 · Depends: WEB-004
- Files: `docs/decisions/README.md` (index row), `docs/README.md` (map: `roadmap/`, ADR range), `docs/web-erp/README.md`,
  `docs/project/status.md`; FactoryFlow360 `docs/decisions/decision_log.md` (ADR-0009 §2 decisions with sources; C12 as
  limited by C17 versus Transition Plan §25; the outcome of O24; token audiences; Platform Admin namespace as built;
  ERP route versioning; no staging environment for the Web ERP).
- Acceptance: documents consistent with the accepted ADR; each change approved before editing.
- Evidence: —

**WEB-006 · Stale documentation clean-up** — Status: **Not Started** · Priority: P2 · Depends: —
- Files: ADR-0009 §17.5 list.
- Acceptance: each statement matches the code; separate docs-only change, approved first.
- Evidence: —

**WEB-007 · Web ERP foundation and development planning (balanced v1.0, C2)** — Status: **Completed** (plan approved by the
owner 2026-12-25, S8) ·
Priority: P0 (next product-development workstream; owner, 2026-12-20) · Depends: the 2026-12-20 rollback-readiness
records being accurate (documentation only; it does not wait for the O31 release)
- **This is not an assessment of an existing frontend.** `nityagati-web/apps/erp/` does not exist: no directory, no tracked
  file and no commit in the repository's history (checked 2026-12-20). The Flutter ERP is a separate application.
- Scope (planning only): turn v1.0 = read-only office capability (Wave A) plus essential transactions (Wave B) into an
  ordered development plan: the foundation (WEB-301 to WEB-306), the backend readiness each wave needs, and the decisions
  needed first.
- Inputs: ADR-0009, this tracker, the Console patterns in `apps/admin`, and the FactoryFlow360 backend work (§B.1 steps
  1–5 and 12).
- Decisions it will meet: O3 (essential transactions), O8, O10, O14, O17, O22 and O24, all open.
- Does not authorize: creating `apps/erp/`, implementation, deployment or production access. Each needs its own approval.
- Acceptance: a development plan covering the foundation, Wave A and Wave B, with dependencies and open decisions,
  reviewed by the owner.
- Evidence: —
- **Update 2026-12-25:** the draft plan is [`docs/web-erp/development-plan.md`](../web-erp/development-plan.md). Not
  approved; it decides nothing.
  - **Structure:** two tracks, local development and production readiness, meeting at W1b. It proposes foundation sprints
    F1–F5, Wave A sprints A1–A6, Wave B sprints B0–B5 (B0 a proposed new task, WEB-600), and backend items BW-1 and BW-2
    (§B.1 steps 8–9) and BT-1 to BT-4 (BE-3 to BE-6).
  - **New planning decisions:** P-1 (local development before W1b), P-2 (how the web app signs in locally) and P-3
    (whether C33 gates local implementation).
  - **Proposed first step:** decide P-1 to P-3, O17, O14 and O18, then authorize sprint F1 (local only, no push).
- **Approved 2026-12-25 (S8):** the plan, P-1 to P-3, O14, O17 and O18, with clarifications A (C12: local development,
  Demo acceptance after W1b) and B (separate local and production CSP). Sprint F1 authorized: see WEB-301 and WEB-305.

### Phase 1 — Backend contract readiness (FactoryFlow360)

**WEB-101 · BE-1: response documentation for 11 routes** — Status: **Completed** (committed `9e864df`; pushed
2026-12-18; deployed in v3.17.0) · Priority: P0 · Depends: WEB-102
- APIs: `GET /dashboard`, `GET /dashboard/cash-flow`, `GET /account-groups`, five `/ledger-accounts` list variants,
  `GET /outstanding`, `GET /pending-orders`, `GET /stock/current`. **Correction:** the other 8 of the original 19
  (`DELETE` for sales, purchases, receipts, payments, journals, contras, production, and `PATCH /users/{id}/password`)
  answer `204 No Content` and were already documented correctly.
- Acceptance: each route documents its 200 response; response bodies unchanged; AC-FLT passed.
- Evidence (2026-12-10, local): `responses=` used instead of `response_model=` because the latter changed the JSON
  (tested); contract tests in FactoryFlow360 `backend/tests/web_erp_isolation/test_response_contracts.py` validate real
  responses against the schemas; OpenAPI baseline to current 0 breaking, 11 additive; full suite 2579 passed, 0
  failed. Files: `backend/app/api/{dashboard,outstanding,pending_order,stock,ledger_accounts,account_groups}.py`,
  `backend/app/schemas/{dashboard,pending_order,stock,ledger_account}.py`. ADR §22.2.
- Risks: money is rendered as strings on 15 routes (ADR §7.3 correction; RK-36).

**WEB-102 · BE-2: OpenAPI snapshot export** — Status: **Completed** (committed `d064177`; pushed 2026-12-18;
deployed in v3.17.0) · Priority: P0 · Depends: WEB-004
- Files: FactoryFlow360 `backend/scripts/export_openapi.py`, `backend/scripts/compare_openapi.py`,
  `backend/openapi/openapi.json`, `backend/openapi/baseline/openapi-fd896cb.json`, `backend/tests/openapi_contract/`;
  `apps/erp/openapi/openapi.json` will be a copy (ADR §7.2).
- Acceptance: the script produces the schema without a running server; the snapshot regenerates deterministically;
  usable for AC-FLT-2.
- Evidence (2026-12-10, local): byte-identical exports across runs and FastAPI versions; baseline to current 0
  breaking, 11 additive; comparison rules unit-tested (20 tests). ADR §22.1.

### Phase 2 — Shared-production security, authorization and recovery readiness (W1b steps 1–12)

**WEB-201 · BE-9: token audiences, route classes, Web ERP sign-in, per-request checks, origin binding, cut-off** —
Status: **Blocked** (W0) · Priority: P0 · Depends: WEB-004
- Files/APIs: FactoryFlow360 `core/security.py` (`aud`, `iat`, decoding), `dependencies/auth.py` (`get_current_user`),
  `services/auth_service.py`, `api/auth.py` (new sign-in route), `core/config.py` (Web ERP origin, cut-off), a route
  class table, tests.
- Acceptance: AC-AUTH-1 to 8; AC-FLT (mobile tokens still accepted; tokens without `aud` accepted only until the
  cut-off).
- Evidence: part A (§B.1 step 4) implemented and tested locally on 2026-12-10: FactoryFlow360
  `backend/app/core/route_classification.py` (177 routes, data only, not enforced) and
  `backend/tests/route_classification/` (363 tests, AUTH-4). ADR §22.3. After the O31 retirement (step 12,
  2026-12-18, local): 172 routes and 382 tests (ADR §22.7). Parts B and C not authorized.
- Risks: RK-28 (cut-off handling); the class table must stay in step with Appendix A (completeness test).

**WEB-202 · BE-10: allow-list, staff permission, histories, sign-in events, privileges** — Status: **Blocked** (W0;
O28, O29) · Priority: P0 · Depends: WEB-004
- Files/APIs: FactoryFlow360 migrations (§13.1 tables), models, repositories, services,
  `GET`/`PUT /platform-admin/organizations/{organization_id}/web-erp-access`, `scripts/apply_db_privileges.sql` and
  `verify_db_privileges.sql` (strengthened), tests.
- Acceptance: AC-AUTH-3, 9, 10; tables empty after migration (default deny).
- Evidence: —

**WEB-203 · BE-12: cross-organization tests** — Status: **In Progress** (Wave A with customer tokens committed locally
`16ac8a9`; ISO-6, other roles and Waves B–D remain) · Priority: P0 · Depends: WEB-004
- Acceptance: AC-ISO for every Wave A route before W1b (all v1 routes in WEB-701); coverage test ISO-7.
- Review corrections (2026-12-10): B's Cash ledger added to the unchanged-data check; strict query-ID checks (empty
  lists or 404); valued register, valued summary, product monthly summary and latest ledger added to report
  invariance with own-records and totals assertions; tokens from real sign-in with `membership_id`; real nulls for the
  nullable pending-order fields. Each new assertion shown to fail under an injected defect. 83 isolation and 24
  contract tests.
- Evidence (2026-12-10, local): FactoryFlow360 `backend/tests/web_erp_isolation/` covers all 55 Wave A routes; ISO-1
  to 5 and ISO-7 pass; no cross-organization defect found. Remaining: ISO-6 with Web ERP tokens (§B.1 step 11), other
  roles and restricted templates (AC-AUTH-6), Waves B–D (WEB-701). ADR §22.4.
- Notes: no dedicated isolation tests found for units, day close, dashboard, production vouchers and salary vouchers
  (ADR F-12).

**WEB-204 · BE-11: reset coverage and coverage guard** — Status: Not Started · Priority: P0 · Depends: WEB-004
- Files: FactoryFlow360 `repositories/organization_purge_repository.py`; tests.
- Acceptance: AC-RST-1 to 6.
- Evidence: investigation only (ADR §13.4). **No reset executed; no reset code modified.**

**WEB-205 · Demo test identities** — Status: **Blocked** (O20 number source; owner approval to create) · Priority: P0 ·
Depends: O20
- Acceptance: the six identities of ADR §13.2 exist under C22 (dedicated test identities, controlled numbers, strong
  passwords kept outside the repository).
- Evidence: — (no account created or changed)

**WEB-206 · Bullet Bricks evidence baseline** — Status: **Blocked** (W0; WEB-202, WEB-214 deployed; O27; owner approval
for read-only queries) · Priority: P0 · Depends: WEB-202, WEB-214, WEB-210
- Acceptance: AC-BB-1 to 3 baseline recorded (operational evidence counts and outcomes only); fingerprint B0 as a
  supplement; ADR §13.7 retention rules.
- Evidence: —

**WEB-207 · Production CORS and 429 CORS for `https://app.nityagati.com`** — Status: Not Started · Priority: P0 ·
Depends: ADR §14.4 steps 0–13; owner approval (VPS change)
- Acceptance: preflights for both origins verified; admin origin still allowed; no wildcard. Applied **last** in W1b.
- Evidence: —

**WEB-208 · Restore drill (C16, C25, C31, C36)** — Status: **Blocked** (separate execution approval; WEB-222 / RK-32;
O32; read-only B2 key created by the owner; owner scheduling) · Priority: P0 · Depends: WEB-222
- Plan: ADR §13.8: `mktemp -d /var/tmp/ff360-restore-drill-<RUN_ID>.XXXXXX`, `mukesh:mukesh` mode 700; Compose
  project `ff360-restore-drill` with an `internal` network, no ports, 0.5 CPU, 768 MiB without swap, 256 processes,
  lowest I/O weight; read-only B2 key via the AWS CLI, deleted afterwards; abort criteria; cleanup verification table.
  Executed by the owner as `mukesh`; `claudeops` cannot run it.
- Acceptance: AC-DR-0 to 9.
- Evidence: plan documented (sessions 3–4). Earlier Stage 23 toolkit exists outside the repositories; its 2026-12-03
  production run stopped partway; no `/var/tmp/ff360-restore-rehearsal-*` remains [I]; container and volume unknown.
  **Not executed.**

**WEB-209 · BE-13: destructive scripts refuse outside local and test** — Status: **Completed** (committed
`1bc07f2`; pushed 2026-12-18; deployed in v3.17.0) · Priority: P0 ·
Depends: WEB-004
- Files: FactoryFlow360 `backend/scripts/reset_database.sh`, `seed_database.py`, `seed_demo_data.py`,
  `core/config.py` (`APP_ENVIRONMENT`); production value (VPS change, approved separately).
- Acceptance: each script refuses when `APP_ENVIRONMENT` is unset or `production`; runs when `local` or `test`.
- Evidence (2026-12-10, local): guard in `backend/app/core/script_guard.py` and the two reset scripts; 50 tests in
  `backend/tests/script_guard/` (Python, Bash and Windows PowerShell; reset scripts run as copies with stub commands);
  production needs no change (unset already refuses). Not covered: legacy SQL files (RK-37). Pre-existing
  `reset_database.ps1` parse defect fixed. ADR §22.5.

**WEB-210 · Supplementary fingerprint script** — Status: **Blocked** (W0) · Priority: P1 · Depends: WEB-004
- Files: FactoryFlow360 `backend/scripts/organization_fingerprint.sql` (proposed name).
- Acceptance: SELECT only; counts, salted digests and change counts; no business values; reviewed, committed and tested
  locally on two synthetic organizations before first use.
- Evidence: —

**WEB-211 · nginx login limit for the Web ERP sign-in route** — Status: Not Started · Priority: P0 · Depends:
WEB-201; owner approval (VPS change)
- Acceptance: same per-IP limit as `POST /auth/login` (G2), verified.
- Evidence: —

**WEB-212 · Enable Nityagati Demo** — Status: Not Started · Priority: P0 · Depends: WEB-202, WEB-205, WEB-206,
WEB-208, WEB-215; owner approval
- Acceptance: one recorded change by the permitted Platform Staff account; Bullet Bricks has no access row; production
  checks of ADR §14.4 step 11 with demo identities only.
- Evidence: —

**WEB-213 · BE-14: WORKER mobile remediation (C20)** — Status: **Blocked** (W0 approval of the O25 plan) · Priority: P0
· Depends: WEB-004
- Steps: evidence counts (owner-approved read-only query) → observe release (proposed 7 days) → owner decisions on hits
  → enforcement release (ADR §6.4.4).
- Files: FactoryFlow360 `dependencies/auth.py` (central WORKER rule using the route class table), logging, tests.
- Acceptance: AC-WRK-1 to 5; AC-FLT.
- Evidence: —
- Risks: RK-21, RK-22.

**WEB-214 · BE-15: reset safeguards and Bullet Bricks reset protection (C24, C34)** — Status: **Blocked** (implementation
authorization; production release also needs the replacement procedure approved (WEB-219) and the privilege checks
reviewed (WEB-218)) ·
Priority: P0 · Depends: WEB-004, WEB-204
- Files: FactoryFlow360 migration (reset-protection and reset-event tables), `repositories/organization_purge_repository.py`,
  `services/organization_data_reset_service.py`, `services/organization_deletion_service.py`,
  `services/organization_self_reset_service.py`, `schemas/organization.py` (`confirm_organization_id`), privilege
  scripts; Flutter `features/settings/` reset page (coordinated release).
- Acceptance: AC-RST-7 to 10; Bullet Bricks protected by the owner-run script before W1b and before any demo reset.
- Evidence: —

**WEB-215 · Owner-run grant and protection scripts (C30)** — Status: **Blocked** (W0) · Priority: P0 · Depends: WEB-202,
WEB-214
- Files: FactoryFlow360 `backend/scripts/` (pattern of `create_platform_staff.py`), connecting as
  `factoryflow_migrator` with `SET LOCAL ROLE factoryflow_owner`.
- Acceptance: grants and revokes `MANAGE_ORGANIZATION_WEB_ACCESS` and protects, lifts (with expiry) or restores reset
  protection, each with its history row in one transaction; logic tested automatically on local disposable databases;
  AC-DB-5. **Run on the VPS only by the owner as `mukesh`; Claude never runs them or obtains their credentials.**
- Evidence: —

**WEB-216 · BE-16: Platform Staff token audience** — Status: **Blocked** (W0) · Priority: P0 · Depends: WEB-004
- Files: FactoryFlow360 `core/security.py` (`create_platform_staff_token`, `decode_platform_staff_token`),
  `dependencies/platform_staff.py`; Console sign-in unchanged (new token after release).
- Acceptance: AC-AUTH-11 and 12; Console works after one new sign-in.
- Evidence: —

**WEB-217 · BE-17: privilege scripts and AC-DB** — Status: **Blocked** (W0) · Priority: P0 · Depends: WEB-202,
WEB-214
- Files: FactoryFlow360 `backend/scripts/apply_db_privileges.sql`, `verify_db_privileges.sql`,
  `backend/tests/db_privileges/`, `docs/ops/db_privileges.md`.
- Acceptance: AC-DB-2 to 5.
- Evidence: —

**WEB-218 · Owner-run read-only privilege re-verification (W1b step 0)** — Status: Not Started · Priority: P0 · Depends:
owner action
- Commands: ADR §13.9 (verify script, `pg_stat_activity` by user, role attributes, database owner). Read-only; run by
  the owner as `mukesh`.
- Acceptance: AC-DB-1 recorded (no secrets) and reviewed by the owner **before any database privilege change** (C33).
- Evidence: — (production cutover evidence of 2026-12-03 is in FactoryFlow360 `production_deployment.md` §48; current
  production privileges are unverified)

**WEB-219 · Reset replacement procedure and single-organization recovery** — Status: Not Started · Priority: P0 for
approval of procedure A; P1 for building B2 · Depends: WEB-004; O26
- Content: ADR §13.4.3 (A controlled reset; B recovery: B1 whole-database restore, B2 single-organization recovery to be
  built and rehearsed with synthetic data) and §13.4.4 (Workforce).
- Acceptance: procedure A approved by the owner before Bullet Bricks protection is set; B2 rehearsed locally before any
  real use.
- Evidence: —

**WEB-223 · `compare_openapi.py`: detect request-field and parameter type changes** — Status: Not Started · Priority:
P1 (before AC-FLT-2 is relied on for a release that changes request schemas) · Depends: authorization
- Deferred by the owner from the steps 1–5 review corrections (2026-12-10). Also enum and `additionalProperties`
  changes.
- Acceptance: unit tests showing each of these is reported as breaking.
- Evidence: —

**WEB-220 · O31: retire or replace the shared-key routes** — Status: **In Progress** (`427585a`; deployed in v3.17.0,
owner-confirmed; release closure open) ·
Priority: P0 · Depends: WEB-221, O31
- Decision (owner, 2026-12-18; C37): retire all five shared-key routes. Keep the OWNER self-service reset and Console
  provisioning; retire `provision_organization.ps1`; keep the deletion service dormant. Documentation first, then
  local implementation. Not authorized: commit, push, release, production key removal, container recreation, any
  production change.
- At release (each separately approved): remove both variables from `docker-compose.prod.env` and retire the two
  password-manager entries; regenerate the OpenAPI baseline from the released commit and remove decision O31 from the
  approvals file and from `compare_openapi.py`'s `APPROVED_DECISIONS`; update the production records
  (`production_deployment.md`, `docs/ops/production.md`) and the nityagati-web Console documents (`api-contracts.md`,
  `security-and-audit.md`), `AGENTS.md` and a note on ADR-0004.
- Plan prepared on 2026-12-11 (ADR §6.4.6: five-route dependency matrix, regression tests, sequence and containment
  options A–D). Approved by C37 on 2026-12-18: option C for all five routes, without production containment
  (option B not authorized). The code retirement is implemented locally (see Evidence).
- Acceptance: the decided change is implemented (§B.1 step 12) and applied before W1b completes (C35); no production key
  is unset until WEB-221 has established usage.
- Evidence (2026-12-18, local; ADR §22.7): five routes, two key checks, two route classes, the script and the Compose
  variables removed; services kept (deletion dormant). Implementation run: full suite 2603 passed, 579 skipped, 0
  failed. Independent review: pass with findings, no critical or high; critical suites on the pinned FastAPI 0.136.3
  712 passed, 0 failed. After the authorized corrections (atomicity tests check the injected cause;
  `compare_openapi.py --approved` enforces the registered decision, the exact lines and the baseline's name and
  SHA-256 itself; stale comments): full suite 2630 passed, 579 skipped, 0 failed (FastAPI 0.138.1); critical suites
  on 0.136.3 739 passed, 0 failed; full suite not run on 0.136.3; production's Starlette version not verified.
  OpenAPI: exactly the five approved removals. Remaining: commit, release and production key removal, each
  separately approved.
- Update (later on 2026-12-18): with the owner's approval, committed locally: FactoryFlow360 `develop` `427585a`
  (parent `d80cfab`; the six steps 1–5 commits unchanged) and nityagati-web `develop` `9c89a94` (ADR-0009 and this
  tracker, first committed). Neither commit is pushed. Remaining: push, release and production key removal, each
  separately approved.
- Update (later on 2026-12-18): with the owner's approval, both repositories pushed to `origin/develop` as
  fast-forwards (FactoryFlow360 `fd896cb..427585a`, nityagati-web `a91f904..c52598d`); no CI workflow, so no build or
  deployment. Remaining: release and production key removal, each separately approved.
- Update (2026-12-20): the owner granted approval A (release) for FactoryFlow360 `299cdbd`; it was merged (`58018a6`) and
  tagged `v3.17.0-shared-key-retirement`. The release was paused before deployment, because the image contained the
  untested Starlette 1.11.2 and the original image could not be preserved. The owner has since confirmed that it was
  **deployed**: image `72553f3b0674…`, health endpoints 200, retired routes 404/405, exactly the five approved OpenAPI
  removals.
- **Closure is open** (2026-12-20). Outstanding: the rest of the post-release checks; C22 eligibility of the Nityagati Demo
  OWNER and ADMIN; **rollback readiness, a formal closure condition (owner, 2026-12-20; RR-1 to RR-9)**; approval B (key
  removal) and approval C (records), neither granted. Record: FactoryFlow360 `docs/ops/o31_release_plan.md` §13–§14.
- Evidence review (2026-12-20, local records only): the saved production contract (20:48 IST) is identical to the release
  snapshot and differs from the baseline by exactly the five approved removals. **No evidence was found for the archive, the
  reconstructed image or its isolated test, so no RR criterion is Met.**
- RR-6 draft written (2026-12-20; plan §14.3): the old image with the v3.17.0 Compose file. It **might** keep the five routes
  closed; untested and not approved. RR-8: the production backup of 2026-12-21 21:00 UTC succeeded and was verified (owner-reported, 2026-12-22); the
  synthetic restoration test (part d) is prepared and not run (plan §14.4). Minimum remaining
  activities: plan §14.5.
  - **Update (2026-12-25):** RR-8 part d **passed** (owner-reported).
    - **Run:** procedure Revision 4.4, run ID `c6e4c0aa`. E1–E10 passed and cleanup C1–C3 completed.
    - **Scope:** synthetic data only; no production dump was restored.
    - **Record:** FactoryFlow360 `docs/ops/rr8_result_2026-12-25.md`.
    - **Still open:** RR-8 is not yet marked Met. Plan §14 is in the O31 stash and still shows part d as not run, and the
      owner decides on Met. The limit "the production dump itself was not restored" must be accepted in RR-9.
- Correction (2026-12-19): "no CI workflow, so no build or deployment" holds for FactoryFlow360 only. nityagati-web
  pushes to `develop` are built by Cloudflare Pages (website and Console), limited by build watch paths; the pushes
  concerned changed only `docs/`, so no build is expected (not checked in the Cloudflare dashboard). See ADR §22.7
  (correction, nityagati-web `fbe8e9b`).

**WEB-221 · O31 usage investigation** — Status: **Completed** (2026-12-11; unknowns recorded; decided by C37) ·
Priority: P0 · Depends: —
- Done (2026-12-10, read-only; ADR §6.4.5): no application calls the four Platform Admin key routes (tests and docs
  only); the provisioning route is called only by `backend/scripts/provision_organization.ps1` and tests (the Console
  uses `POST /platform-admin/organizations`); `PLATFORM_ADMIN_API_KEY` is listed among the production environment
  variables in the deployment docs, `ORGANIZATION_PROVISIONING_API_KEY` is not; nginx proxies all five paths through
  `location /` with no rate limit [I].
- Second investigation (2026-12-10, read-only as `claudeops`; ADR §6.4.5): production checkout identical for these
  routes; the environment file and nginx logs are not readable by `claudeops`; nginx keeps only 14 days (from about
  2026-11-26); backend container logs need Docker; no cron entry, systemd unit or timer references the routes; no
  application calls them; the only script is `provision_organization.ps1` (provisioning route); docs still describe the
  script as current, which is stale since Console Create Organization (2026-09-24); how Nityagati Demo was created is
  unknown.
- Done (owner, 2026-12-10): effective key state checked inside the running backend container with the application's
  own tests (empty, placeholder, under 32 characters); no value printed. **Both keys are set and active**: all five
  routes are live behind their keys. This contradicts the earlier assumption that the provisioning key was unset.
- Done (owner, 2026-12-11): log counts, aggregate only. nginx: 15 files, 6,989 lines, every file read, coverage
  2026-11-27 to 2026-12-11, **no request to any of the five routes** (any status). Backend container (created
  2026-12-09, not at the 2026-12-03 cutover as assumed): 1,022 lines, 479 access and 458 application lines, coverage
  2026-12-09 to 2026-12-11, **no request to the five routes and zero key-route reset, deletion and provisioning audit
  events**. Use before 2026-11-27 cannot be established from logs.
- Done (owner, 2026-12-11): checks 4 and 5 answered. The owner personally ran `provision_organization.ps1` on
  2026-09-07 with `ORGANIZATION_PROVISIONING_API_KEY`; it created Nityagati Demo. This is **confirmed historical use**
  of the provisioning route, so the five routes are **not** historically unused. Both keys are stored in the owner's
  password manager. No key value was requested or recorded.
- Unknown: historical use of the Platform Admin key; other copies of either key; any sharing. The Console audit record
  for Nityagati Demo has not been checked (none is expected for a key-route creation [I, code]).
- Check script status: the first version (`o31_owner_checks.sh`) prints no values, IP addresses or log lines, but
  review found false-negative risks: a failed `sudo`, `zcat` or Docker command, or discarded stderr (where the audit
  events are written), could be reported as "no requests". A revised v2 (`o31_owner_checks_v2.sh`, session scratchpad)
  is **proposed, not approved**: only its container key-status section (2026-12-10) and the log-count commands
  derived from its sections 2 and 3 (2026-12-11) have been run, by the owner; the full v2 script has not been run.
- Recommendation [P]: retire all five routes once the checks show no current use (ADR §6.4.5).
- Acceptance: usage established and recorded; O31 can then be decided.
- Evidence: code, documentation and nginx configuration reading (session 5); read-only VPS inspection and the
  owner-run key-status check (session 7).

**WEB-222 · RK-32: verify Stage 23 rehearsal resources** — Status: **Blocked** (owner action; Docker access) ·
Priority: P0 · Depends: —
- Owner checks, as `mukesh`: containers, volumes and networks named `ff360-restore-rehearsal-*` or labelled
  `ff360.restore-rehearsal` (read-only listing). Removal only with separate approval.
- Known: no `/var/tmp/ff360-restore-rehearsal-*` directory remains [I, 2026-12-10].
- Acceptance: none remain, or their removal is approved, done and verified; precondition of any drill (C36).
- Evidence: —

### Phase 3 — Web ERP foundation, shell and deployment pipeline (W1a)

**WEB-301 · Scaffold `apps/erp`** — Status: **Completed** (sprint F1, reviewed and committed locally as `7c17188` on
2026-12-25; pushed 2026-12-26; not deployed) · Priority: P0 · Depends: WEB-004
- Files: `apps/erp/` (own `package.json` and lockfile, ADR-0006); patterns copied from `apps/admin/src/{api,auth,app,layouts}`.
- Acceptance: `npm ci && npm test && npm run build` pass in `apps/erp`; `apps/admin` and `apps/website` unchanged.
- Evidence (2026-12-25, local):
  - `apps/erp`: `npm ci`, typecheck, 27 tests and the build pass.
  - Console: `npm ci`, 97 tests and the build pass. Website: `npm ci` and the build pass (Windows).
  - No tracked change under `apps/admin` or `apps/website`.
  - In F1, only `src/app` is copied from the Console. `api`, `auth` and `layouts` belong to F2–F4.

**WEB-302 · Generated API types** — Status: **Completed** (sprint F2, reviewed and committed locally on 2026-12-25;
pushed 2026-12-26; not deployed) · Priority: P0 · Depends: WEB-102, WEB-301
- Acceptance: types generated from the committed snapshot; transport compiles against them; test forbids
  `/platform-admin` and `/organization-provisioning` paths.
- Evidence (2026-12-25, local; details in `docs/web-erp/development.md`, "API contract and transport"):
  - **Snapshot:** a byte copy of FactoryFlow360 `427585a`, with its SHA-256 recorded and tested.
  - **Types:** generated from the customer routes only (110 of 119 paths), with a drift test.
  - **Transport:** typed calls only, with compile-time tests; `ApiError` keeps the backend's `code`.
  - **Scan:** a test fails if a platform or provisioning path appears anywhere in `src`.
  - **Money and dates:** exact formatting, with tests.
  - **Results:** typecheck passes, 111 tests pass, and 4 mutation checks were caught. The bundle is unchanged.
  - **Review and fixes:** a read-only review led to four changes:
    - exact handling of numbers in exponent form;
    - a test that the contract fits the transport;
    - a check of `VITE_API_BASE_URL`;
    - the untested `api:sync` refusal path recorded for F5.

**WEB-303 · Authentication and session** — Status: Not Started · Priority: P0 · Depends: WEB-302, WEB-201
- APIs: the Web ERP sign-in route (BE-9), `GET /auth/me`, `GET /permissions/me`, `GET /organization`.
- Acceptance: sign-in, validation on load, global 401 sign-out, 403 handling per ADR §11.2, `sessionStorage` key
  `nityagati_erp_customer_token` (if O14 accepted).
- Evidence: —

**WEB-304 · Application shell** — Status: **Completed** (sprint F4, reviewed and committed locally on 2026-12-26;
pushed 2026-12-26; not deployed; the shell's visual review in a browser waits for F3) · Priority: P0 · Depends: WEB-303 (built first
against a session interface: S9)
- Acceptance: desktop-first layout (C3); navigation gated by `/permissions/me`; "Demo" marker for Nityagati Demo;
  build identifier visible; "In development" labels.
- Evidence (2026-12-25, local; details in `docs/web-erp/development.md`, "Application shell"):
  - **Layout and navigation:** a Mantine AppShell. The menu is built from `/permissions/me`, and every Wave A and B
    entry has its own address and an "In development" page.
  - **Header and footer:** the organization from `/organization`, with the Demo marker (exact name, S9); the build
    identifier and API host.
  - **Also:** the narrow-screen notice (O11), an error boundary, and URL list parameters (page, size, sort, search).
  - **Tests:** 161 pass; 4 mutation checks caught (menu gating, Demo rule, session guard, session-scoped cache).
  - **Review and fixes (2026-12-26):** a read-only review led to five changes:
    - the shell's cached data is keyed by the session, so a new session never sees the previous one's organization or
      menu;
    - F3 must clear the cache on sign-out (recorded);
    - the bundle-size warning is recorded, with code splitting planned for the first Wave A pages;
    - the retry rule is tested;
    - the password icon and a documentation wording are corrected.
  - **Browser:** headless Chrome shows the signed-out page under both the dev and production policies, with 0 CSP
    refusals and 0 console errors. The shell itself is not browser-checked yet: it needs a session (F3).

**WEB-305 · Security headers** — Status: **In Progress** (local part done 2026-12-25; the deployed check waits for W1a) ·
Priority: P0 · Depends: WEB-301
- Files: `apps/erp/public/_headers` (from `apps/admin/public/_headers`).
- Acceptance: CSP with `connect-src https://api.nityagati.com`; verified locally and on the deployed address at W1a.
- Evidence (2026-12-25, local): production `connect-src` is exactly `https://api.nityagati.com`, and `dist/_headers` equals
  `public/_headers`. The dev server uses an in-memory policy:
  - `connect-src`: the local API and the dev server itself;
  - `script-src`: adds the Fast Refresh preamble's hash only.

  Headless Chrome checks, tests and a mutation check are in `docs/web-erp/development.md`. The deployed check is still
  pending.

**WEB-306 · CI workflow** — Status: **In Progress** (sprint F5 reviewed, committed and pushed on 2026-12-26; the first
GitHub run passed; no linter, see below) · Priority: P1 · Depends: WEB-301; O10
- Files: `.github/workflows/` (new).
- Acceptance: typecheck, lint, tests and build for `apps/erp` and `apps/admin` on push to `develop`.
- Evidence (2026-12-26, local; details in `docs/web-erp/development.md`, "Continuous integration"):
  - **Workflow:** `.github/workflows/ci.yml`, with two jobs: typecheck, tests and build for `apps/erp` (plus a check of
    the production headers) and for `apps/admin`.
    - **Security:** read-only permissions; actions pinned to commit SHAs; no secrets; no `pull_request_target`.
    - **Runs:** a newer push to a pull request cancels its earlier run. Each push to `develop` or `master`, and each
      manual run, has its own concurrency group, so it is never cancelled and never cancels another run. A push of
      several commits checks only the last one. (Corrected in session 18: the first version shared one group per
      branch, where GitHub cancels an older pending run.)
  - **Linux:** the steps were run in WSL Ubuntu with the official Node 22.24.0 build. Web ERP: 171 tests, build and
    headers check passed. Console: 97 tests and build passed.
  - **Mutation checks:** both caught.
  - **`api:sync`:** its refusal path, open since F2, is now tested (`sync-core.mjs`, 10 tests).
  - **Not met:** "lint", because neither app has a linter. It is recorded as a separate decision, not added here.
  - **First GitHub run (2026-12-26, session 19):** run `51942268137`, triggered by the push of `77dd310` to `develop`.
    Both jobs passed on `ubuntu-24.04`, with every step successful:
    - Web ERP: 27 s, including the production headers check;
    - Management Console: 42 s.

    Read through the public GitHub API, without authentication.
  - **Console test reliability (session 18):** the tests pass every time when the machine is not overloaded. When it is
    heavily overloaded, some fail because a wait runs out: Testing Library's 1 s default, or the 15 s test timeout. No
    deterministic test or application defect was reproduced. Watch the first GitHub runs (session 18 entry).

**WEB-307 · Cloudflare Pages project and hostname (gate W1a)** — Status: **Blocked** (O24) · Priority: P0 ·
Depends: WEB-301, WEB-305; O8; O24; owner approval
- Acceptance: as decided in O24 (trigger, preview address, promotion to `app.nityagati.com`); first deployment
  deploys only this project; headers verified.
- Evidence: —

**WEB-308 · Pre-API interface preview** — Status: **Blocked** (decision O22) · Priority: P1 · Depends: WEB-304, O22
- Acceptance (if fixtures chosen): synthetic fixtures compiled into the build, clearly marked, no API calls; removed
  or disabled after W1b.
- Evidence: —

### Phase 4 — Demo connection and Wave A

**WEB-401 · Gate W1b evidence and approval** — Status: Not Started · Priority: P0 · Depends: WEB-201 to WEB-220,
WEB-303
- Acceptance: ADR-0009 §14.4 steps 0–14 complete in order, with evidence; owner approval recorded.
- Evidence: —

**WEB-402 · Dashboard** — Status: Not Started · Priority: P1 · Depends: WEB-401, WEB-101
- APIs: `GET /dashboard`, `GET /dashboard/cash-flow`, `GET /pending-orders`.
- Acceptance: figures match Flutter for Nityagati Demo on the same day.
- Evidence: —

**WEB-403 · Books and reports** — Status: Not Started · Priority: P1 · Depends: WEB-401
- APIs: `/reports/day-book`, `/reports/trial-balance`, `/reports/profit-loss`, `/reports/balance-sheet`,
  `/reports/cash-flow`, `/ledger`, `/ledger/latest`; ledger statement print view.
- Acceptance: figures match Flutter for the same ranges; report access respected per role (Appendix A).
- Evidence: —

**WEB-404 · Outstanding and stock reports** — Status: Not Started · Priority: P1 · Depends: WEB-401, WEB-101
- APIs: `/outstanding`, `/stock/*`.
- Acceptance: as WEB-403.
- Evidence: —

**WEB-405 · Masters: parties, products, units, ledger accounts** — Status: Not Started · Priority: P1 ·
Depends: WEB-401, WEB-101
- Acceptance: view, create, edit per master access; validation messages from the backend shown; Flutter sees the same
  records.
- Evidence: —

**WEB-406 · Approvals, organization profile, own password** — Status: Not Started · Priority: P1 · Depends: WEB-401
- APIs: `/approval-requests`, `GET/PUT /organization`, `PATCH /users/{id}/password`.
- Evidence: —

**WEB-407 · CSV export of reports and lists** — Status: Not Started · Priority: P1 · Depends: WEB-403
- Acceptance: CSV of loaded data opens correctly in Excel; partial exports labelled.
- Evidence: —

### Phase 5 — Transaction integrity (FactoryFlow360 backend)

**WEB-501 · BE-3: IST business date** — Status: **Blocked** (decision O4; production container timezone unverified) ·
Priority: P0 for Wave B · Depends: WEB-004, O4
- Files: 10 `date.today()` call sites in `backend/app/services/`; `docker-compose.yml`.
- Acceptance: "today" is the Indian date at 00:00–05:30 IST in tests; AC-FLT passed.
- Evidence: —

**WEB-502 · BE-4: no future dates for non-owner-tier roles** — Status: **Blocked** (decision O5) · Priority: P0 for
Wave B · Depends: WEB-501, O5
- Files: `backend/app/services/permission_service.py`.
- Acceptance: per-role tests; Flutter non-owner entries (today's date) accepted.
- Evidence: —

**WEB-503 · BE-5: voucher numbering under concurrency** — Status: Not Started · Priority: P0 for Wave B ·
Depends: WEB-004
- Files: the 8 voucher repositories' `next_seq`; services.
- Acceptance: concurrent-save tests in one organization produce distinct numbers and no 500.
- Evidence: —

**WEB-504 · BE-6: actor columns and change history** — Status: **Blocked** (decision O6, design) · Priority: P0 for W2 ·
Depends: WEB-004
- Files: voucher header models, a migration, services.
- Acceptance: actors recorded on create/update; history survives delete; Flutter-created vouchers covered.
- Evidence: —

**WEB-505 · AC-FLT after each backend release (recurring)** — Status: Not Started · Priority: P0 · Depends: each
backend release
- Acceptance: AC-FLT-1 to 6; results logged in §G.3.
- Evidence: —

### Phase 6 — Essential transactions (Wave B)

Transaction list subject to O3. Each task: list, view, create, edit, delete, print view, closed-day 409 handling.

**WEB-601 · Sales** — Status: Not Started · Priority: P1 · Depends: WEB-501 to WEB-504, WEB-101
**WEB-602 · Purchases** — Status: Not Started · Priority: P1 · Depends: as WEB-601
**WEB-603 · Receipts** — Status: Not Started · Priority: P1 · Depends: as WEB-601
**WEB-604 · Payments** — Status: Not Started · Priority: P1 · Depends: as WEB-601
**WEB-605 · Day close and approval-request flow** — Status: Not Started · Priority: P1 · Depends: WEB-501

- Shared acceptance: in Nityagati Demo, each web voucher produces the same `ledger_entries` and `stock_transactions` as
  the same voucher entered on Android; print views show only API-provided figures.
- Evidence: —

### Phase 7 — Testing, hardening and production safety verification (W2 evidence)

**WEB-701 · AC-ISO for every route used by v1** — Status: Not Started · Priority: P0 · Depends: Phases 4–6
**WEB-702 · AC-AUTH and AC-WRK repeated for the W2 release, all Appendix A rows** — Status: Not Started · Priority: P0
**WEB-703 · Transaction integrity and web/Android parity** — Status: Not Started · Priority: P0
**WEB-704 · AC-FLT for the W2 release** — Status: Not Started · Priority: P0
**WEB-705 · Audit history verification** — Status: Not Started · Priority: P0 · Depends: WEB-504
**WEB-706 · Backup and recovery for W2** (repeat the drill if the schema changed since WEB-208; fresh verified backup
before connection) — Status: Not Started · Priority: P0 · Owner approval required
**WEB-707 · Security hardening** (finding 29 decision; finding 35 browser check on both apps; CSP verification) —
Status: Not Started · Priority: P0
**WEB-708 · Connect and disconnect procedures; disconnect rehearsed with Nityagati Demo** — Status: Not Started ·
Priority: P0 · Depends: WEB-202
**WEB-709 · AC-BB complete for W2** — Status: Not Started · Priority: P0 · Depends: WEB-206
**WEB-710 · Reset-protection scope review (O26)** (if every organization is protected by default, confirm the
resettable list) — Status: Not Started · Priority: P1 · Depends: WEB-214

- Acceptance for Phase 7: every row of ADR-0009 §14.5 has recorded evidence.
- Evidence: —

### Phase 8 — Controlled Bullet Bricks connection and v1.0 release

**WEB-801 · W2 approval recorded** — Status: Not Started · Priority: P0 · Depends: Phase 7
**WEB-802 · Connection procedure** (fresh verified backup; permitted staff account enables Bullet Bricks with the W2
approval as reason; reset protection stays; owner read-only check and one controlled transaction; evidence recorded) —
Status: Not Started · Priority: P0 · Depends: WEB-801
**WEB-803 · Pilot period** (O12) — Status: Not Started · Priority: P0 · Depends: WEB-802. This is the Web ERP pilot; the
Bullet Bricks Flutter pilot of 2026-12-20 (§G.3) does not count towards it
**WEB-804 · Release `erp-v1.0.0` (W3)** — Status: Not Started · Priority: P0 · Depends: WEB-803; owner approval

### Phase 9 — Additional ERP functionality

**WEB-901 · Wave C** (journals, contras, orders, production, adjustment requests, attendance, payroll, worker view,
permission settings) — Status: Not Started · Priority: P2
**WEB-902 · Credential policy and Wave D** (users and worker logins; O19; reclassify the Wave D routes to "Mobile and
Web") — Status: Not Started · Priority: P2
**WEB-903 · Deferred features** (GST, Excel/Tally import, multiple organizations) — Status: Not Started (deferred, C5)
· Priority: P2

---

## D. Decision register

### D.1 Confirmed owner decisions

C1–C6 and C8–C36 (§A.2; full text and approval sources in ADR-0009 §2). C7 is withdrawn (S4 item 7). O1 was decided by
C13, O29 by C30, O30 by C31. C1–C25 dated 2026-12-09; C26–C36 dated 2026-12-10. **Gate W0 accepted 2026-12-10 (S6)**,
architecture approval only (C32).

### D.2 Open decisions and proposals awaiting approval

| # | Question | Status | Recommendation (not decided) | Needed by |
|---|---|---|---|---|
| O1 | Technical control keeping non-approved organizations out | **Decided (C13)** | — | — |
| O2 | Token separation and WORKER exclusion on the web | **Accepted at W0** as target design | ADR §6.4.3, Appendix A | — |
| O3 | Which transactions are "essential" | Open | Sales, purchases, receipts, payments | Phase 6 |
| O4 | Business-date implementation | Open | Backend helper fixed to Asia/Kolkata | Phase 5 |
| O5 | Scope of the future-date rule | Open | Non-owner-tier, all dated vouchers including attendance | Phase 5 |
| O6 | Record token audience in change history | Open | — | Phase 5 |
| O7 | Extra protection for the public deployment | Open | Cloudflare Access when available (D10) | Phase 3 |
| O8 | Build watch path | Open | `apps/erp/*` | Phase 3 |
| O9 | Feedback channel and review cadence | Open | — | Phase 3 |
| O10 | Deployment waits for CI | Open | — | Phase 3 |
| O11 | Minimum supported screen width | **Decided** (S9, 2026-12-25) | 1280 px design, 1024 px minimum, notice below | Phase 3 |
| O12 | Pilot period before `erp-v1.0.0` | Open | Two weeks without data corrections | Phase 8 |
| O13 | Billing or entitlement for Web ERP access | Open | Not in v1; not a product entitlement | Later |
| O14 | Token storage | **Decided** (S8, 2026-12-25) | `sessionStorage`, key `nityagati_erp_customer_token` | Phase 3 |
| O15 | Printing approach | Open | HTML print views | Phase 6 |
| O16 | Platform Admin namespace and ERP route versioning | Open | Accept as built | W0 |
| O17 | `packages/api-client` | **Decided** (S8, 2026-12-25) | Types in `apps/erp` in v1 | Phase 3 |
| O18 | Inactive-account 403 handling | **Decided** (S8, 2026-12-25) | Keep 403; end the session; inactive screen | Phase 3 |
| O19 | What unblocks Wave D | Open | A credential policy | Phase 9 |
| O20 | Demo test identities | Design accepted at W0; **open: source of the six controlled numbers**; creation separately approved | — | Phase 2 |
| O21 | Allow-list and permission design | **Accepted at W0** as target design | ADR §13.1 | — |
| O22 | Interface preview before W1b | Open | Shell only, or synthetic fixtures in the build | Phase 3 |
| O23 | Bullet Bricks safeguards and evidence | **Accepted at W0** as target design | ADR §13.7 | — |
| O24 | Deployment trigger and production promotion (`apps/erp` only; not backend releases: owner, 2026-12-20) | **Open** (C7 withdrawn); no Web ERP deployment or promotion authorized | Options in ADR §12.1; nothing decided | W1a |
| O25 | WORKER remediation plan and timing | **Accepted at W0**: observe (7 days), then enforce before W1b; each release separately authorized | — | — |
| O26 | Reset protection: final approval; may protection precede single-organization recovery (B2) | **Open** (C29, C34). Default-protected model with Demo resettable accepted in principle; no removal of Bullet Bricks' reset and no production change until the replacement procedure is separately approved | Protect without waiting for B2 | Before §B.1 step 6 release |
| O27 | Database access for the supplementary fingerprint | Open | Read-only session as `factoryflow_app` | Phase 2 |
| O28 | User interface for managing the allow-list | Open | API at W1b; Console section before W2 | Phase 2 |
| O29 | How the staff permission and reset protection are granted | **Decided (C30)** | — | — |
| O30 | B2 key for the restore drill | **Decided (C31)**: read-only key | — | — |
| O31 | Shared static API keys (Platform Admin reset/deletion; provisioning) | **Decided: C37** (2026-12-18): retire all five; deployed in v3.17.0 (owner-confirmed, 2026-12-20); release closure open; keys stay in the production environment file until approval B | Retire all five once the owner checks show no current use; reintroduce deletion later as a Platform Staff permission if needed (ADR §6.4.5) | Before W1b completes |
| O32 | Restore-drill tooling | Open | Adapt the reviewed Stage 23 toolkit to the ADR §13.8 Compose specification | Before WEB-208 |

### D.3 Technical proposals awaiting approval (accepted only with ADR-0009)

Waves A–D and v1.0 = A + B; generated types inside `apps/erp`; copied Console patterns; `sessionStorage`; backend
readiness items BE-1 to BE-15; token audiences, route classes and the access gate; the allow-list, permission and event
tables and privileges; the WORKER remediation plan; the reset safeguards; the restore-drill plan; HTML print views and
client-side CSV; gates W0–W3 and the W1b order; demo operating rules (ADR §13); acceptance-criteria contents (ADR §15);
Platform Admin namespace and versioning records; error-handling table.

### D.4 Rejected approaches

| Approach | By | Reason |
|---|---|---|
| Separate demo backend, database, VPS or deployment | Owner (C12) | Cost and maintenance. Reopen only by explicit owner decision |
| Duplicate Bullet Bricks database | Owner (C10) | Shared live data |
| Copying the Flutter UI | Owner (C3) | Own desktop-first UI |
| WORKER access to the Web ERP | Owner (C4) | — |
| A WORKER restriction that breaks the Workforce app | Owner (C14) | Workforce functionality preserved |
| Leaving WORKER over-permission to a later decision | Owner (C20) | Security issue |
| Procedural control only for organization access | Owner (C13) | No technical refusal |
| Configuration-file or environment-variable allow-list | Owner (C13) | Must be database-backed |
| Any active Platform Staff account may change access | Owner (C21) | Distinct permission required |
| CORS or `Origin` alone as access control | Owner (C15) | Browser mechanisms, not authorization |
| Unmarked mobile tokens | Owner (C19) | Both audiences explicit |
| Fingerprints as the primary safeguard | Owner (C23) | Supplementary only |
| Personal or customer numbers for demo accounts | Owner (C22) | Dedicated test identities |
| Treating S1 item 7 as approval of automatic production deployment | Owner (S4 item 7) | Unresolved (O24) |
| WORKER exclusion only in web code | ADR-0009 (proposal) | No business rule only in web code |
| A product entitlement for web access (`ERP_WEB`) | ADR-0009 (proposal) | Conflicts with the locked "one product, Mobile + Web applications" |

### D.5 Decisions that may need revisiting

- Token storage, if office users find per-tab sign-in disruptive.
- Backend PDF generation, when sharing documents by WhatsApp or email becomes a requirement.
- Extraction to `packages/`, when the Console adopts generated types.
- Cloudflare Access for `app.nityagati.com` and `admin.nityagati.com`, when payment-card access allows Zero Trust Free
  (D10).
- A demo flag on organizations, if procedures based on `organization_id` prove error-prone.
- A separate Workforce token audience, if Workforce and ERP mobile need different rules.
- A Console UI for granting staff permissions, if owner-run scripts become a bottleneck.

---

## E. Risk and blocker register

| ID | Risk or blocker | Impact | Mitigation | Owner approval needed | Status |
|---|---|---|---|---|---|
| RK-01 | No backend control decides who may use the Web ERP; tokens carry no audience (ADR F-10) | WORKER and Bullet Bricks users could use the Web ERP before approval | BE-9, BE-10 (WEB-201, WEB-202), AC-AUTH, before W1b | W0 | **Blocker (open)** |
| RK-02 | Production CORS changed before the backend gate is deployed | Opens RK-01 in practice | W1b order: CORS last (ADR §14.4); CORS is not a control (C15) | With WEB-207 | Open (procedure) |
| RK-03 | Isolation shown by code reading only; uneven isolation tests (F-12) | An unknown cross-organization defect would expose data | AC-ISO (WEB-203, WEB-701) | — | Open |
| RK-04 | Reset misses six adjustment tables (F-11) | Demo resets fail, or leave stale adjustments; deletion fails | BE-11 (WEB-204); no reset before AC-RST | — | Open |
| RK-05 | `users.mobile` unique across organizations (F-09) | Number disclosure; numbers held platform-wide | Dedicated test identities and controlled numbers (C22) | O20 | Open |
| RK-06 | Demo identified only by `organization_id` (F-14) | Operator error could target the wrong organization | IDs, never names; explicit ID and name on every reset; reset protection | — | Open |
| RK-07 | Destructive seed/reset scripts (F-15) | Running them in production would damage all data | BE-13 (WEB-209), deployed in v3.17.0 (2026-12-20) | — (no production change needed) | Open (mitigation deployed; review) |
| RK-08 | Development testing on production (C12) versus Transition Plan §25 | Bugs run against the production database | C12 limited by C17; gates; approvals; decision-log entry (WEB-005) | WEB-005 | Open |
| RK-09 | Server date probably UTC (BE-3) | Day lock and date rules wrong between 00:00 and 05:30 IST | WEB-501 | O4 | Open |
| RK-10 | Future dates allowed for non-owner roles (BE-4) | Future-dated vouchers | WEB-502 | O5 | Open |
| RK-11 | Voucher numbering collisions (BE-5) | A simultaneous save fails | WEB-503 | — | Open |
| RK-12 | No actor or change history on vouchers (BE-6) | Cannot tell who changed data | WEB-504 | O6 | Open |
| RK-13 | No restore test since role separation; none from B2 | Recovery unproven | WEB-208 before W1b (C16, C25); WEB-706 | Yes | Open |
| RK-14 | Backend changes could break Flutter or Workforce | Pilot disruption | AC-FLT after every release (WEB-505) | — | Open |
| RK-15 | Deployment of unfinished work at a customer hostname | Unreviewed UI public; §25 conflict | O24 undecided; nothing deployed until then; O7 | O24, O7 | Open |
| RK-16 | Public `/docs` and `/openapi.json` (finding 29) | API map exposed | Turn off after BE-2 | Yes | Open |
| RK-17 | Browser 429 message unverified (finding 35) | Network error instead of a rate-limit message | 429 CORS; browser check | With WEB-207 | Open |
| RK-18 | Weak credential policy | Account takeover risk grows with a browser surface | Wave D routes mobile only; credential policy (O19) | O19 | Open |
| RK-19 | Per-IP login limit shared by an office (M2 deferred) | Office users locked out together | Monitor 429s | — | Open |
| RK-20 | Demo load on a 1-vCPU production host with no container limits (F-16) | Slower responses for Bullet Bricks | No load testing on production; drill resource limits | — | Open (rule) |
| RK-21 | WORKER mobile tokens over-permitted on 124 routes (F-21) | A WORKER can create, edit and delete vouchers through the API | BE-14 (WEB-213) before W1b (C20) | O25 | **Blocker (open)** |
| RK-22 | Unknown whether any WORKER uses the Flutter ERP | Enforcement could cut off a real user | Observe release and owner decisions before enforcement (ADR §6.4.4) | O25 | Open |
| RK-23 | Organization deletion likely blocked by `platform_audit_events` and the new history tables (F-20) | A deletion would fail and roll back | Decide before any deletion | — | Open (informational) |
| RK-24 | Every active Platform Staff account could change access | Unauthorized enablement of Bullet Bricks | `MANAGE_ORGANIZATION_WEB_ACCESS` (C21), granted only by the owner's script (C30) | — | Open (design ready) |
| RK-25 | A fingerprint cannot prove "unchanged" for an organization in daily use | False alarms or hidden changes | Fingerprint supplementary; primary safeguards (C23) | — | Mitigated by design |
| RK-26 | Bullet Bricks can be reset today by its OWNER (Flutter) or by anyone holding the Platform Admin key; no durable record; recovery only by whole-database restore (F-22, F-23) | Irrecoverable loss of the customer's data | BE-15 reset protection before W1b (C24); durable reset record; restore drill | O26, O29 | **Blocker (open)** |
| RK-27 | The restore drill handles production data on the production host | Data exposure or production impact | ADR §13.8: isolated project, no ports, internal network, resource limits, abort criteria, cleanup | W0; O30 | Open |
| RK-28 | Token cut-off mis-set | Mobile users signed out early, or tokens without `aud` accepted too long | Cut-off = release time; AC-AUTH-7; AC-FLT-6 after release | — | Open |
| RK-29 | Owner-run scripts use migrator credentials on production | A faulty script could change more than intended | Reviewed and committed scripts; logic tested locally; confirmation by typed name; single transaction; run only by the owner after approval (C30) | — | Open |
| RK-30 | After any reset, WORKER users keep their logins but lose their worker profiles | Workforce app returns 404 for them until profiles are re-created | Documented (ADR §13.4.1); include in demo-reset checklist | — | Open |
| RK-31 | Shared-key routes (F-24): **both `PLATFORM_ADMIN_API_KEY` and `ORGANIZATION_PROVISIONING_API_KEY` are set and active in production** (verified 2026-12-10, owner-run check, no value read; the earlier assumption that the provisioning key was unset was wrong); all five routes publicly reachable through nginx `location /` with no rate limit [I]; no request to them in the available log windows (nginx 2026-11-27 to 2026-12-11) [I, owner-run]; provisioning key used historically (2026-09-07); both keys in the owner's password manager; other copies and sharing unknown [owner] | A holder of a shared key can reset or delete any unprotected organization, or provision organizations | Reset and deletion protection (BE-15); O31 resolved before W1b completes (C35); WEB-221 | O31 | Open until key removal (approval B). **Update 2026-12-20:** v3.17.0 is deployed and the five routes answer 404/405 (owner-confirmed); a rollback before key removal would bring them back |
| RK-32 | Leftover Stage 23 rehearsal container, volume or network may hold a production data copy | Data at rest outside the managed database | WEB-222 (owner verifies with Docker); **precondition of any drill (C36)**; drill pre-flight refuses if found (AC-DR-7) | Removal needs approval | Open (unknown) |
| RK-33 | Single-organization recovery (B2) does not exist | After an unintended reset, only a whole-database restore, affecting every organization | Reset protection; procedure B2 built and rehearsed (WEB-219) | O26 | Open |
| RK-35 | Local virtual environment FastAPI 0.138.1 differs from the pinned 0.136.3 used in production | Local results might not match production behaviour | New suites verified under both (O31, 2026-12-18: critical suites 739 passed on 0.136.3 via the system Python 3.12, all pins exact; full suite not run there; production's Starlette version, unpinned, not verified); reinstall the local environment from `requirements.txt` | — | Open |
| RK-36 | Money is rendered as JSON strings on 15 routes and as numbers on others (ADR §7.3 correction) | Web ERP mis-parses or rounds amounts if it assumes numbers | Follow generated per-field types; decimal-safe formatting in `apps/erp` | — | Open |
| RK-37 | Legacy SQL scripts (`001_recreate_users.sql` drops tables; `001_migrate_users.sql`, `002_seed_owner.sql`) cannot be guarded | Running one against production by hand would damage data | Rule: never run them; candidates for removal or archiving in a later, approved change | Removal needs approval | Open |
| RK-38 | **O31 release paused without a tested rollback image.** The original production image (`2dd372a96bbe`) is probably not recoverable (content `7ea26b16…` missing; cause not confirmed). The running container may hold the only copy of the production filesystem. The candidate image contains the untested Starlette 1.11.2 | Recreating or removing the container could lose that copy, and the release could not be rolled back to the same image | Restrictions in force: no `up -d`, `down`, container removal, prune, Docker or containerd restart, or `docker commit`. Seven read-only diagnostics not run; options A–D recorded, none selected (FactoryFlow360 `docs/ops/o31_release_plan.md` §13) | Yes: preservation option, candidate version, §4 re-run | **Open.** The entry's other columns are the original record, from before the deployment. **Update 2026-12-20:** v3.17.0 is deployed (owner-confirmed). An archive of the old container's filesystem and a reconstructed image were retained and tested in isolation; the image is not the exact original, and a full production rollback was not tested. Do not assume the old container or original image still exists; the diagnostics are withdrawn. **Blocks:** rollback readiness; **O31 release closure** (formal condition, owner, 2026-12-20); and any production change that recreates, replaces or removes the backend container without separate approval. It does not affect the deployment's success. Closes when RR-1 to RR-9 are Met (plan §14); a production rollback test is not mandatory (owner, 2026-12-20). **Evidence review 2026-12-20: none is Met**, and no record of the archive, image or test was found locally. **A rollback to v3.16.0 can reactivate the five retired shared-key routes** (plan §14.2); no rollback is authorized. **Update 2026-12-25:** RR-8 part d (synthetic-data backup and restore test, Revision 4.4, run `c6e4c0aa`) **passed** (owner-reported; FactoryFlow360 `docs/ops/rr8_result_2026-12-25.md`). No RR criterion is yet marked Met |
| RK-34 | The boundary of C30 depends on `claudeops` never gaining Docker, `sudo` or read access to the environment file | Claude could reach production credentials | Rule 13–14; ADR §13.10 | — | Open (rule) |

---

## F. Session handoff

### F.1 Required fields for every entry

Date and session number; last completed task; current task and exact progress; files changed (committed or not);
tests and verification performed, with results; outstanding issues; decisions needed from the owner; recommended next
task; commands or context to resume; repository heads at the end of the session.

### F.2 Handoff log (newest first)

#### 2026-12-26 — Session 19 (first push of the Web ERP foundation; R1; first CI run)

- **Last completed task:** the first push of `apps/erp`, approved by the owner after the R1 check.
  - **R1 (read-only, before the push):** the 7 commits change 73 paths in their combined diff. A 74th,
    `apps/erp/src/App.test.tsx`, was added in F1 and deleted in F4. These were compared with the watch paths from the
    owner's dashboard screenshots: `nityagati-admin` `apps/admin/*`, and `nityagati-web` `apps/website/*`,
    `package.json`, `.npmrc`, `.nvmrc` and `.node-version`.
    - **No path clearly matched.** No root build file changed; the only root files changed are `.gitignore` and
      `AGENTS.md`.
    - **One path uncertain:** `apps/erp/package.json` against the website's `package.json`. Cloudflare's *Build watch
      paths* page does not say whether a pattern with no wildcard matches nested files.
    - **Result: CONDITIONAL.** The push was below Cloudflare's limits (7 commits, 74 paths).
  - **Push:** `git push origin develop`, `16ab6fe..77dd310`, a fast-forward: `fb49291`, `88d451c`, `7c17188` (F1),
    `ab7179b` (F2), `81ec7ef` (F4), `b44f68a` (F5) and `77dd310` (the F5 review correction). There was no fetch:
    every check before the push used the recorded tracking ref, and the remote accepted the push.
  - **CI:** run `51942268137` on `77dd310` passed. Web ERP took 27 s and the Management Console 42 s; every step
    succeeded, including the headers check. This is the first of the 10 runs the session 18 follow-up asked to watch.
  - **Cloudflare (owner-reported, dashboard):**
    - **Result:** neither `nityagati-admin` nor `nityagati-web` deployed `77dd310`.
    - **What this settles:** the R1 uncertainty. A nested `apps/erp/package.json` did not trigger the website project.
      It matches the 2026-12-04 push, where a nested `apps/admin/package.json` did not either.
    - **Still unconfirmed:** that a change under `apps/admin/` or `apps/website/` does trigger a build.
- **Current task and exact progress:** push complete and verified. This documentation update is local and
  uncommitted.
- **Files changed (uncommitted):** this tracker (header; WEB-301, WEB-302, WEB-304 and WEB-306; this entry) and
  `docs/project/status.md`.
- **Verification performed:**
  - **Before the push:** branch `develop`, HEAD `77dd310`, local `origin/develop` `16ab6fe`, 7 ahead and 0 behind;
    exactly the 7 approved commits; no tracked or staged changes; only `F5-review.patch` untracked.
  - **After the push:** `develop` and `origin/develop` both `77dd310`, 0 ahead and 0 behind; `F5-review.patch`
    unchanged (SHA-256).
  - **GitHub:** job and check-run results read from the public GitHub API. The commit had only the two GitHub Actions
    check runs, with no Cloudflare check run or commit status.
- **Outstanding issues:**
  - **O10** (deployment waits for CI) and **O8** (the Web ERP's build watch path) are still open.
  - No linter.
  - The 9 remaining CI runs of the session 18 follow-up are still to be watched.
- **Decisions needed from the owner:** whether to commit this record; the next step (the BW-1/BW-2 backend work for
  F3).
- **Repository heads:** nityagati-web `develop` `77dd310`, equal to `origin/develop`, plus this uncommitted update and
  the untracked `F5-review.patch`; FactoryFlow360 `develop` `3c8a4f1` (2 ahead, not pushed).

#### 2026-12-26 — Session 18 (F5 review findings: CI concurrency and Console test reliability; local only)

- **Last completed task:** the two findings of the read-only F5 review of `b44f68a`, as instructed by the owner.
  - **Concurrency:** corrected (session 17 correction note).
    - Each push to `develop` or `master`, and each manual run, now has its own group: `ci-CI-<run ID>`.
    - Pull requests keep one group each, `ci-CI-refs/pull/<n>/merge`, with `cancel-in-progress`.
    - Nothing else in the workflow changed: jobs, steps, permissions, pins, Node version and triggers.
  - **Console tests:** investigated; no test or application change.
    - **Under heavy load:** 34 failures across 5 failing runs. All 30 whose messages were recorded were a wait that
      ran out, never a wrong value: a `findBy*` or `waitFor` that hit Testing Library's default 1 s limit before the
      page rendered, or a test that hit the 15 s timeout. The other 4, from the review's first run, have no recorded
      messages. The long credentialGuard test takes 4.7–7.8 s when not overloaded.
    - **Ruled out:** order dependence (3 shuffled runs passed), shared state (each test builds its own fake backend
      and the session store is cleared), missing awaits, and application defects.
    - **Conclusion:** The observed failures correlate with machine overload; no deterministic defect was reproduced.
- **Current task and exact progress:** done locally; **uncommitted**, awaiting the owner's review.
- **Files changed (uncommitted):** `.github/workflows/ci.yml` (concurrency group and its comment only),
  `docs/web-erp/development.md` (the "Runs and cancellation" bullet), and this tracker (header, WEB-306, the session
  17 correction, this entry).
- **Verification performed (Windows, Node 22.15.1):**
  - **Concurrency:** the workflow parses (`js-yaml`), and its concurrency expressions were evaluated per event. This
    was an emulation of GitHub's `&&`/`||`; `actionlint` was not available.
  - **Console runs:**
    - unloaded: all pass, including 3 shuffled and 3 final runs;
    - with 8 CPU-burning processes: 2 of 5 runs failed (11 and 13 failures);
    - alongside the ERP suite: 3 of 8 runs failed (4, 2 and 4 failures);
    - with a scratchpad-only diagnostic that raises the 1 s wait limit to 5 s: 3 of 3 passed. The baseline runs in the
      same window also passed, so this does not prove the fix.
  - **Final:** Console typecheck, 97/97 three times, and the build; ERP typecheck, 171/171, the build and the headers
    step.
- **Outstanding issues:**
  - The Console tests may fail intermittently on a slow or busy CI runner. The proposed follow-up, not applied:
    - watch the Console job's first 10 GitHub runs;
    - if one fails with this signature, raise Testing Library's wait limit in `apps/admin/src/test/setup.ts` to a
      measured value;
    - split the six-scenario test in `credentialGuard.test.tsx` into separate tests.
  - Separately, `organizations.test.tsx` "searches on submit…" uses `findByRole` on a fresh page, against the advice
    in the same file's first test.
  - Unchanged from session 17: no linter; R1; O10.
- **Decisions needed from the owner:** review and commit approval; whether to adopt the follow-up; whether to push,
  after the R1 check.
- **Repository heads:** nityagati-web `develop` `b44f68a` (6 ahead of origin; plus the uncommitted changes above and the
  untracked `F5-review.patch`, not created in a session); FactoryFlow360 `develop` `3c8a4f1` (2 ahead).
- **Update (later on 2026-12-26):** after two wording corrections, committed locally as `77dd310` with the owner's
  approval, then pushed in session 19.

#### 2026-12-26 — Session 17 (sprint F5: CI workflow; local only)

- **Last completed task:** sprint F5 (WEB-306), authorized by the owner: build, review, fix, review, commit.
  - **Workflow:** `.github/workflows/ci.yml` runs typecheck, tests and build for `apps/erp` and `apps/admin` on pushes
    and pull requests to `develop` and `master`, plus a check of the ERP's production headers.
  - **Also:** `api:sync`'s rules moved into `scripts/sync-core.mjs` and tested.
- **Current task and exact progress:** F5 committed locally; not pushed. The workflow has never run on GitHub.
- **Verification performed:**
  - the steps ran in WSL Ubuntu with the official Node 22.24.0 build, verified by checksum, on a clean clone. The ERP
    passed 171 tests and the Console 97; both builds and the headers check passed;
  - the YAML parses; both mutation checks were caught;
  - Windows: typecheck, tests and build pass;
  - FactoryFlow360 was only read through Git.
- **Review:** the first pass found two points, both fixed:
  - runs on `develop` and `master` were cancelled by newer pushes; now only pull-request runs are;
  - a hard-coded path in the sync script's log message.

  The second pass found nothing further.
- **Correction (2026-12-26, session 18):** the first point's fix was incomplete. Runs on a branch still shared one
  concurrency group, and GitHub cancels an older *pending* run in a group even without `cancel-in-progress`. The
  documented claim that every commit keeps its own result was also wrong: a push of several commits gets one run.
  Corrected in session 18.
- **Outstanding issues:**
  - **No linter:** neither app has one. Adding ESLint would be a separate decision.
  - **First run on GitHub:** needs an approved push.
  - **R1 (push risk):** the recorded Cloudflare watch paths are `apps/website/*` plus root files (website, 2026-12-04)
    and `apps/admin/*` (Console, 2026-12-09). Neither covers `apps/erp/`, `.github/` or `docs/`, so the push should
    build neither. Re-read the dashboards before the first push.
  - **O10** (deployment waits for CI) is still open; it is needed before W1a.
- **Decisions needed from the owner:**
  - whether to push, after the R1 check;
  - whether to add a linter;
  - the next step: the BW-1/BW-2 backend work for F3.
- **Repository heads:** nityagati-web `develop` 6 ahead of origin after this commit; FactoryFlow360 `develop`
  `3c8a4f1` (2 ahead).

#### 2026-12-25 — Session 16 (sprint F4: application shell; local only)

- **Last completed task:** sprint F4 (WEB-304), authorized by the owner with three decisions (S9):
  - F4 is built before F3 against a session interface;
  - O11: 1280 px design, 1024 px minimum;
  - the Demo marker uses the organization's exact name.
- **Current task and exact progress:** F4 reviewed, fixed and committed locally on 2026-12-26 (owner-approved); not
  pushed.
- **Files changed (uncommitted):**
  - `apps/erp`:
    - `package.json` and `package-lock.json`: React Router, TanStack Query and Tabler icons, at the Console's versions,
      plus user-event for tests;
    - `vite.config.ts` (build identifier) and `src/vite-env.d.ts`;
    - `src/App.tsx`, `src/app/` (providers, query client, routes, shell queries), `src/session/`, `src/layouts/`,
      `src/pages/` and `src/components/`;
    - `src/lib/`: list parameters, Demo rule and build information;
    - tests: `src/test/renderApp.tsx` and `shell.test.tsx`, plus three unit tests. `src/App.test.tsx` is replaced.
  - Outside `apps/erp`: ADR-0009 (S9, §5, O11), the plan, `development.md`, `status.md` and this tracker.
- **Verification performed:**
  - typecheck, 161 tests and the build pass; 4 mutation checks caught;
  - a read-only review found 5 points (1 medium, latent until F3; 1 low; 3 nits); all fixed or recorded;
  - every test file once failed with "Vitest failed to find the current suite". The cause was a stale lock in
    `node_modules/.vite` left by a force-stopped dev server; deleting the cache fixed it (now in development.md).
  - headless Chrome CSP checks pass (signed-out page only);
  - `apps/admin`, `apps/website` and FactoryFlow360 unchanged.
- **Outstanding issues:**
  - The shell has not been seen in a browser: without a session, only the signed-out page renders. Visual review at
    1024 and 1280 px waits for F3.
  - F3 must clear the query cache on sign-out, as the Console does.
  - Vite's 500 KB chunk warning: plan route-level code splitting with the first Wave A pages.
  - The menu's visibility rules mirror the backend guards by hand (presentation only). They should be rechecked when a
    page is built or a guard changes.
- **Decisions needed from the owner:** review F4; whether to commit; the next step (F5, or the BW-1/BW-2 backend work
  for F3).
- **Repository heads:** nityagati-web `develop` `ab7179b` (4 ahead of origin); FactoryFlow360 `develop` `3c8a4f1` (2
  ahead). Nothing committed or pushed.

#### 2026-12-25 — Session 15 (sprint F2: API contract and transport; local only)

- **Last completed task:** sprint F2 (WEB-302), authorized by the owner.
  - **Contract chain:** the backend snapshot is copied from FactoryFlow360's committed file (`427585a`) by
    `npm run api:sync`; types are generated for customer routes only.
  - **Transport:** typed `api` object; errors keep the backend's code.
  - **Formatting:** exact money and IST business-date helpers. Tests and mutation checks are in place.
- **Current task and exact progress:** F2 reviewed, fixed and committed locally (owner-approved); not pushed. F3 not started (it needs
  BW-1 and BW-2 in the backend for local sign-in, P-2).
- **Files changed (uncommitted, all in `apps/erp` unless noted):**
  - `package.json` and `package-lock.json` (`openapi-typescript` 7.13.0, `api:*` scripts), `.gitattributes`;
  - `openapi/openapi.json` and `openapi/source.json`;
  - the `scripts/` folder (4 files);
  - `src/api/`: `client.ts`, three tests, and `generated/schema.ts`;
  - `src/lib/`: money and business-date helpers with tests;
  - `src/test/fakeBackend.ts`;
  - outside `apps/erp`: `docs/web-erp/development.md`, `docs/project/status.md`, this tracker, the plan's F2 row.
- **Verification performed:**
  - typecheck passes, 111 tests pass, and the build passes;
  - a read-only review found 4 points (1 low bug, 1 missing guard, 2 nits); all fixed or recorded;
  - mutation checks of the type tests, the path scan and the drift test were all caught;
  - the bundle is unchanged;
  - `apps/admin`, `apps/website` and FactoryFlow360 are unchanged (FactoryFlow360 is only read through Git).
- **Outstanding issues:**
  - Mobile-only routes (Appendix A, for example `/api/v1/workforce/me/*`) are still in the generated types. The backend
    will refuse Web ERP tokens on them (BW-1). Removing them from the types needs the route classes exported with the
    contract; this is noted for BW-1, not done.
- **Decisions needed from the owner:** review F2; whether to commit; authorize the next step.
  - Under P-2, F3 needs BW-1 and BW-2 implemented locally in FactoryFlow360 first.
  - F4 (the shell) and F5 (CI) could also be done next.
- **Repository heads:** nityagati-web `develop` `7c17188` (3 ahead of origin); FactoryFlow360 `develop` `3c8a4f1` (2
  ahead). Nothing committed or pushed.

#### 2026-12-25 — Session 14 (sprint F1: `apps/erp` foundation; local only)

- **Last completed task:** the owner approved the WEB-007 plan (S8: P-1 to P-3, O14, O17, O18; clarifications A and B), and
  sprint F1 was implemented: `apps/erp` (React, Vite, TypeScript, Mantine; placeholder page only), production
  `public/_headers`, and a local-development CSP built in memory (`security-headers.ts`).
- **Current task and exact progress:** F1 done locally; uncommitted; awaiting owner review. F2 not started.
- **Files changed (uncommitted):**
  - New: `apps/erp/` (19 files, including `package-lock.json`), `docs/web-erp/development.md`.
  - Modified: `.gitignore` (ERP `dist/` and `*.tsbuildinfo`), `AGENTS.md`, `docs/README.md`, `docs/web-erp/README.md`,
    `docs/project/status.md`, ADR-0009 (S8; O14, O17 and O18 decided), this tracker, and the plan's status and decision rows.
- **Verification performed:**
  - `apps/erp`: `npm ci`, typecheck, 27 tests, build; mutation checks of the header and dev-server CSP tests.
  - Headless Chrome 159 CSP checks of the dev and preview servers (development.md).
  - Read-only review of F1, then fixes: the preamble hash is now tested (`devServerCsp.test.ts`); `.env` files are read
    from `apps/erp`; every dev-server mode gets the policy or refuses to start; documentation corrections.
  - Console: `npm ci`, 97 tests, build. Website: `npm ci`, build (Windows).
  - No production access.
- **Outstanding issues:**
  - The deployed-header check waits for W1a.
  - The website build was checked on Windows, not Linux. Not required: no website or root build file changed, only
    `.gitignore`.
- **Decisions needed from the owner:** review F1; whether to commit; authorize F2 when ready.
- **Recommended next task:** F2 (generated types and transport), after approval.
- **Repository heads:** nityagati-web `develop` `fb49291` (1 ahead of origin); FactoryFlow360 `develop` `3c8a4f1` (2
  ahead). Nothing committed or pushed.

#### 2026-12-25 — Session 13 (WEB-007 started; documentation only)

- **Last completed task:** drafted the WEB-007 development plan, [`docs/web-erp/development-plan.md`](../web-erp/development-plan.md).
- **Current task and exact progress:** WEB-007 In Progress; the draft awaits the owner's review. Nothing approved.
- **Files changed (uncommitted):** the new plan; this tracker (WEB-007 entry, header, this entry).
- **Verification performed:**
  - Inputs read: ADR-0009, this tracker, `apps/admin`, FactoryFlow360 `app/core/route_classification.py` (Wave A 55
    routes, Wave B 24) and the OpenAPI snapshot (172 operations).
  - No code written, no tests run, no production access.
- **Decisions needed from the owner:** P-1, P-2, P-3, O17, O14 and O18 before sprint F1–F3; the rest by the dates in plan §5.
- **Recommended next task:** owner review of the plan; then sprint F1 (scaffold `apps/erp`, local only), if authorized.
- **Context to resume:** plan §3 (two tracks), §5 (decisions), §6 (sprints).
- **Repository heads:** nityagati-web `develop` `fb49291` (1 ahead of origin); FactoryFlow360 `develop` `3c8a4f1` (2
  ahead). Nothing committed or pushed this session.

#### 2026-12-25 — Session 12 (RR-8 part d result recorded; documentation only)

- **Last completed task:** recorded the owner-reported result of RR-8 part d.
  - **Run:** the synthetic-data backup and restore test, procedure Revision 4.4 (FactoryFlow360
    `docs/ops/RR-8-Revision-4.4.md`), run ID `c6e4c0aa`, 2026-12-25.
  - **Result:** Gates P1, P2, P3, P5, P7c and P9 printed PASS; setup blocks P4, P6, P7, P7b and P8 completed. E1–E10 passed. C1–C3 completed with `EXISTING-ENVIRONMENT-UNCHANGED`, `CLEANUP-COMPLETE` and
    `WORKSPACE-REMOVED`.
  - **Key values:** PostgreSQL 17.10; 47/47 tables; identical fingerprints; privileges verified with no violations; a
    162,461-byte custom-format dump; both releases read the earlier sales and wrote their own; sales 1 → 3.
- **Current task and exact progress:** documentation complete, **not committed**.
- **Files changed (uncommitted):**
  - FactoryFlow360: `docs/ops/rr8_result_2026-12-25.md` (new) and `docs/ops/backup.md` §12 (dated note). The procedure
    `docs/ops/RR-8-Revision-4.4.md` is untracked and was not changed.
  - nityagati-web: this tracker (header, the O31 closure note in §C, RK-38, this entry).
- **Verification performed:** document cross-references checked. No tests, no production access, no VPS command.
- **Outstanding issues:**
  - FactoryFlow360 `docs/ops/o31_release_plan.md` §14, §14.1, §14.4 and §14.5 exist only in the O31 stash
    (`o31-docs-status-2026-12-23`). There, part d still reads "Not run". They need updating once the stash is restored,
    which is a separate owner decision.
  - RR-8 is not yet marked Met.
  - RR-1 to RR-7 and RR-9 are unchanged.
  - RK-13 is unchanged: production recovery is still unproven, because no production archive has been restored.
- **Decisions needed from the owner:**
  - whether and when to restore the O31 stash, so plan §14 can be updated;
  - whether RR-8 is Met, given parts a–c without raw output and part d with synthetic data only;
  - whether to commit the procedure and the result record.
- **Recommended next task:** WEB-007 (Web ERP foundation planning), as the owner directed.
- **Context to resume:** FactoryFlow360 `docs/ops/rr8_result_2026-12-25.md`; plan §14.4 (in the stash); RK-38.
- **Repository heads:** FactoryFlow360 `develop` `299cdbd`; nityagati-web `develop` `16ab6fe`. Unchanged; nothing
  committed.

#### 2026-12-20 — Session 11 (status records; documentation only)

- **Last completed task:** recorded three developments on the owner's instruction: the Bullet Bricks Flutter pilot and
  operational adoption (FactoryFlow360 `docs/audits/AUDIT_TRACKER.md`; §G.3); the paused O31 release and its open rollback
  investigation (FactoryFlow360 `docs/ops/o31_release_plan.md` §13; WEB-220, RK-38); and the return to the original Web ERP
  objective (WEB-007).
- **Current task and exact progress:** documentation complete, **not committed**. O31 is merged and tagged but not deployed.
  The rollback investigation stays open: no diagnostic has been run, and no preservation option is selected or
  authorized.
- **Files changed (uncommitted):** nityagati-web: this tracker and `docs/project/status.md`. FactoryFlow360:
  `docs/ops/o31_release_plan.md`, `docs/ops/production.md`, `docs/audits/AUDIT_TRACKER.md`,
  `docs/backend/production_deployment.md`, `docs/backend/web_erp_backend_readiness.md`, `docs/roadmap.md`,
  `docs/CHANGELOG.md`.
- **Verification performed:** `git diff --check`; file listing (`apps/erp/` absent). No tests run. No production access in
  this session's documentation work.
- **Outstanding issues:** RK-38; Starlette 1.11.2 untested; §4 of the release plan must be re-run, with revised expected
  values, if the deployment does not happen on 2026-12-20; C22 eligibility unverified; four O24 statements in ADR-0009
  (§2, §6.4.6, §14.2 W0-14, §20) still read as if O24 also gated backend releases.
- **Risk note (assessment, statuses unchanged):** Bullet Bricks has used Nityagati as its primary system for new
  transactions since 2026-12-20, so RK-12 (no change history), RK-13 (recovery unproven), RK-26 (reset possible), RK-33 (no
  single-organization recovery) and RK-38 now have a higher impact than when they were written.
- **Decisions needed from the owner:** whether to run the diagnostics; a preservation option; the Starlette version; a new
  release window; C22 eligibility; whether to commit these records; when to start WEB-007.
- **Recommended next task:** for production, the seven read-only diagnostics (owner-run). For product development, WEB-007.
- **Repository heads at end of session:** FactoryFlow360 `master` `58018a6`, `develop` `299cdbd`; nityagati-web `develop`
  `16ab6fe`; nityagati-workforce `master` `c761c6b`. FactoryFlow360 and nityagati-web have the uncommitted changes above.
- **Context to resume:** FactoryFlow360 `docs/ops/o31_release_plan.md` §13–§14; WEB-007; WEB-220; RK-38.
- **Update (later on 2026-12-20):** owner clarifications applied. RK-38 now says what it blocks; its findings are unchanged.
  WEB-007 is a foundation and planning task. The project status documents show three separate tracks. Corrections to the
  ADR-0009 O24 statements are proposed, not applied. **The owner stated that v3.17.0 is deployed; this conflicts with the
  records and needs confirmation before any diagnostic is run.** No production command was run.
- **Update (later still on 2026-12-20; replaces the state described above where they differ):** the owner confirmed that
  v3.17.0 **is deployed**, and that an archive and a reconstructed image of the old backend were retained and tested in
  isolation. Recorded as owner-confirmed. The seven diagnostics are withdrawn. Rollback readiness is now a formal O31 closure
  condition, with criteria RR-1 to RR-9 (plan §14); none is accepted yet. The four O24 statements in ADR-0009 were
  corrected with the owner's approval; O24 stays open. Files also changed: ADR-0009.
  **Next:** collect the RR evidence from the existing deployment and archive records; WEB-007 for product development. No
  production command was run; nothing was committed.
- **Update (evidence review, 2026-12-20):** the owner agreed the RR framework and approved the RR-7 and RR-9 approach in
  principle; a production rollback test is not mandatory. Local records were searched: the OpenAPI checks are now evidenced;
  no RR criterion is Met. ADR-0009 §22.7 has a dated clarification (deployed, not closed). **Next:** the owner supplies the
  archive, image and isolated-test records; then the RR-6 procedure is drafted for review.
- **Update (RR-6 draft, 2026-12-20):** the rollback procedure is drafted (plan §14.3) with its assumptions, risks and eight
  isolated tests; not run, not tested, not approved. RR-8 evidence is defined (plan §14.4), and the minimum activities to close
  O31 are listed (plan §14.5). All nine RR criteria stay Not met; approvals B and C stay not granted.

#### 2026-12-18 — Session 10 (O31 local commits; local only)

- **Last completed task:** with the owner's explicit approval, the reviewed O31 changes were committed locally:
  FactoryFlow360 `develop` `427585a` (`feat(security)!: retire O31 shared-key API routes`; 47 files; parent `d80cfab`)
  and nityagati-web `develop` `9c89a94` (ADR-0009 and this tracker, first committed; parent `a91f904`). Then this
  documentation-only commit recorded them (ADR §22.7 status update; WEB-001, WEB-220, the status lines and the
  session 8 and 9 entries).
- **Current task and exact progress:** complete. **Not pushed, not released, not deployed**; production unchanged
  (five routes live, both keys set).
- **Verification performed:** before the commits, all three working trees were identical to the final audit and
  `git diff --check` was clean; after them, all three were clean. No fetch or push; remote-tracking refs unchanged.
- **Outstanding issues:** as in session 9 (full suite not run on 0.136.3; production's Starlette version unverified;
  RK-31 open until release and key removal; the pre-existing suite-order sensitivity).
- **Decisions needed from the owner:** push; later, release and production key removal (each separately).
- **Recommended next task:** owner decision on pushing both repositories.
- **Repository heads at end of session:** FactoryFlow360 `develop` at `427585a` (seven commits ahead of
  `origin/develop` `fd896cb`); nityagati-web `develop` at this documentation commit on `9c89a94` (two ahead of
  `origin/develop` `a91f904`); nityagati-workforce `master` `c761c6b` (clean).
- **Context to resume:** ADR §22.7 (status update), WEB-220.
- **Update (later on 2026-12-18):** with the owner's approval, both repositories were pushed to `origin/develop` as
  fast-forwards after a fetch showed origin unchanged: FactoryFlow360 `fd896cb..427585a` (steps 1–5 and O31) and
  nityagati-web `a91f904..c52598d`; this push-status update was then committed and pushed too. No CI workflow exists
  in either repository, so nothing was built or deployed. Still not released; production unchanged. Decisions now
  needed from the owner: release, then production key removal (each separately).
- **Correction (2026-12-19):** the update above is wrong about nityagati-web. It has no GitHub workflow, but
  Cloudflare Pages Git integration builds the website and the Console on every push to `develop`, limited by build
  watch paths (`docs/management-console/deployment.md`). The pushes `a91f904..c52598d` and `c52598d..7bb4f60`
  changed only `docs/`, so no build is expected; not checked in the Cloudflare dashboard. FactoryFlow360 has no
  deployment automation. See ADR §22.7 (correction, `fbe8e9b`).

#### 2026-12-18 — Session 9 (O31: independent pre-commit review and authorized corrections; local only)

- **Last completed task:** read-only independent review of the whole O31 change (verdict: pass with findings; no
  critical or high finding), then the owner-authorized corrections: the three atomicity tests now prove the injected
  failure is the cause; `compare_openapi.py --approved` enforces the approval itself (registered decision O31 with its
  exact lines and baseline, approvals file bound to the baseline's name and SHA-256, strict format, exit status 2 if
  invalid); stale comments (`OrganizationSelfResetRequest`, `OrganizationResetRequest`) and two docstrings re-wrapped;
  ADR §22.7, WEB-220, RK-35 and status wording corrected (ADR §22.7).
- **Current task and exact progress:** complete locally; **not committed, not pushed, not released**. Production was
  neither changed nor tested.
- **Files changed (uncommitted):** FactoryFlow360: `scripts/compare_openapi.py`, the approvals file, the OpenAPI
  snapshot (one description), two schema files, `dependencies/platform_staff.py`, `scripts/create_platform_staff.py`,
  four test files, `CHANGELOG.md`, `openapi_contract.md` and `web_erp_backend_readiness.md`. nityagati-web: ADR-0009
  and this tracker (untracked).
- **Verification performed:** full backend suite 2630 passed, 579 skipped, 0 failed (FastAPI 0.138.1); critical
  suites on the pinned FastAPI 0.136.3 739 passed, 0 failed (712 in the review, before the new tests); mutation probe:
  all three strengthened atomicity tests fail when the operation fails earlier for another reason; OpenAPI probes with
  exact exit codes (ADR §22.7); `git diff --check` clean.
- **Outstanding issues:** full suite not run on 0.136.3; production's Starlette version not verified; RK-31 open
  until release and key removal; the pre-existing suite-order sensitivity (ADR §22.7).
- **Decisions needed from the owner:** commit approval; later, release and production key removal (each separately).
- **Recommended next task:** owner review of the corrections, then the commit decision.
- **Repository heads at end of session:** unchanged from session 8: FactoryFlow360 `develop` at `d80cfab` (six
  commits ahead of `origin/develop`, plus uncommitted O31 changes); nityagati-web `develop` at `a91f904` (ADR and
  tracker untracked); nityagati-workforce `c761c6b` (clean).
- **Context to resume:** ADR §22.7 (including "Independent review and corrections"), WEB-220.
- **Update (later on 2026-12-18, session 10):** these changes were committed locally with the owner's approval
  (FactoryFlow360 `427585a`; nityagati-web `9c89a94`); not pushed, not released.

#### 2026-12-18 — Session 8 (O31 retirement: documentation first, then local implementation)

- **Last completed task:** O31 decided by the owner (C37, S7): retire all five shared-key routes. Documentation first
  (ADR-0009 §2, §3, §6.4.3, §6.4.5, §6.4.6, §12.3, §13.4.1, §14.4, §17, §19, §21, Appendix A; this tracker;
  FactoryFlow360 documents), then local implementation and tests (ADR §22.7).
- **Current task and exact progress:** implemented and tested locally; **not committed, not pushed, not released**.
  Production still serves the five routes and both production keys are still set; nothing was changed there.
- **Files changed (uncommitted):** FactoryFlow360: routers, dependencies, route classification, Compose and example
  files, comments in related services, schemas and scripts, `scripts/compare_openapi.py`, the OpenAPI snapshot and a
  new approvals file, tests, `CLAUDE.md` and five documents (see `git status`). nityagati-web: ADR-0009 and this
  tracker (untracked). nityagati-workforce: none.
- **Verification performed:** full backend suite 2603 passed, 579 skipped, 0 failed; focused suites as in ADR §22.7;
  OpenAPI comparison with exactly the five approved removals; `git diff --check` clean. Local disposable databases only.
- **Outstanding issues:** RK-31 stays open in production until release and key removal. Pre-existing, unrelated:
  suite-order sensitivity between `tests/platform_staff_organizations` and `tests/platform_audit_events` (ADR §22.7).
  Pinned FastAPI 0.136.3 not re-run in this session (the stated reason, a cleared environment, was wrong; re-run in
  session 9).
- **Decisions needed from the owner:** review of the change; commit approval; later, release and production key
  removal (each separately).
- **Recommended next task:** owner review of `git diff` in FactoryFlow360 and of the two nityagati-web documents.
- **Repository heads at end of session:** FactoryFlow360 `develop` at `d80cfab` (six commits ahead of `origin/develop`,
  plus uncommitted O31 changes); nityagati-web `develop` at `a91f904` (ADR and tracker untracked); nityagati-workforce
  `c761c6b` (clean).
- **Context to resume:** ADR §22.7, WEB-220, then FactoryFlow360 `docs/backend/web_erp_backend_readiness.md`.
- **Update (later on 2026-12-18):** reviewed and corrected in session 9, then committed locally in session 10
  (FactoryFlow360 `427585a`; nityagati-web `9c89a94`); not pushed, not released.

#### 2026-12-10 — Session 7 (O31 investigation; documentation and read-only checks only)

- **Last completed task:** O31 usage investigation (WEB-221) and its review. Source code, documentation and read-only
  VPS inspection as `claudeops` (ADR §6.4.5). One owner-run, read-only check inside the running backend container,
  applying the application's own tests (empty, placeholder, under 32 characters): **both `PLATFORM_ADMIN_API_KEY` and
  `ORGANIZATION_PROVISIONING_API_KEY` are set and active**, so all five shared-key routes are live behind their keys.
  No key value was read, printed or recorded. The keys have not been unset or rotated.
- **Current task and exact progress:** O31 remains **open** (C35). Evidence: historical use of the provisioning route
  confirmed (the owner ran `provision_organization.ps1` on 2026-09-07, creating Nityagati Demo); no request to the
  five routes and no key-route audit event in the available log windows (nginx 2026-11-27 to 2026-12-11; backend
  container created 2026-12-09); Platform Admin key history, other key copies and sharing unknown. The original
  owner-check script had false-negative risks; only the key-status check and the log-count commands derived from v2
  were run, by the owner. Approved ADR wording corrections applied (§6.4.5 status codes, §21 exception wording, DELETE
  not retired "now", §19 O31 status). Retirement plan and containment options prepared in ADR §6.4.6 (not approved).
  No route retirement and no production containment is approved.
- **Incident:** a scripted ADR edit in this session accidentally deleted §6.5 to the start of §13.4. The block was
  restored and verified byte-identical against the pre-edit Claude Code file-history copy of the ADR (and the copy
  before it); only the intended §6.4.5 text differs.
- **Files changed (uncommitted, not pushed):** nityagati-web: ADR-0009 (§6.4.5, new §6.4.6, §19 O31 row) and this
  tracker (header, WEB-220, WEB-221, O31 row, RK-31, session 6 handoff corrections, this entry). No FactoryFlow360 or nityagati-workforce file changed.
- **Verification performed:** ADR compared with its pre-incident copy (`diff`: only §6.4.5 differs); ID resolution
  (C, D, O, S, BE, F, W0, AC, RK, WEB); whitespace checks. No production change, query, HTTP request, deployment, commit
  or push.
- **Outstanding issues:** both shared keys active on internet-reachable routes with no rate limit (RK-31); no use
  observed since 2026-11-27; provisioning used historically; Platform Admin key history and key copies unknown.
- **Decisions needed from the owner:** the O31 decision (ADR §6.4.6 options A–D); whether C34's "existing reset
  functionality" covers the key reset route; whether to approve production containment (option B) separately.
- **Recommended next task:** the owner's O31 decision; then, only if approved, documentation-first code retirement
  (§B.1 step 12) as a local change for review.
- **Repository heads at end of session:** FactoryFlow360 `develop` at `d80cfab`, six commits ahead of `origin/develop`
  (`fd896cb`), not pushed, not released; nityagati-web `develop` at `a91f904` (ADR and tracker untracked);
  nityagati-workforce `c761c6b` (clean).
- **Context to resume:** WEB-221, ADR §6.4.5, then RK-31. The proposed scripts are in the session scratchpad, which
  may be cleared; if lost, they must be prepared and reviewed again.

#### 2026-12-10 — Session 6 (implementation, local only)

- **Last completed task:** §B.1 steps 1–5 implemented and tested locally in FactoryFlow360 (WEB-101, WEB-102, WEB-209,
  WEB-201 part A, WEB-203 Wave A). Committed later in this session (below); not pushed, not released.
- **Current task and exact progress:** review package prepared and the owner-approved corrections applied
  (2026-12-10): B's Cash ledger in the unchanged-data check; snapshot-freshness test runs under every FastAPI version;
  "not committed" wording replaced with "not released" in the FactoryFlow360 changelog and readiness doc; real nulls for
  the nullable pending-order fields; tokens from real sign-in with `membership_id`; the four extra report routes with
  invariance, own-records and totals assertions; and, found during this work, strict query-ID checks (empty lists or
  404), because the earlier "no trace" check missed an injected ledger-balance leak. Item 4 (request-field and parameter
  type comparison) deferred as WEB-223. Test and documentation changes only. Full suite 2586 passed, 579 skipped, 0
  failed. **Committed (owner approval) to FactoryFlow360 local `develop` as six commits: `d064177` (BE-2), `9e864df` (BE-1), `1bc07f2` (BE-13), `e9c5257` (route classification), `16ac8a9` (BE-12 Wave A), `d80cfab` (docs); branch 6 ahead of `origin/develop`; nothing pushed.** The nityagati-web ADR and tracker remain
  uncommitted. Step 6 not authorized.
- **Files changed (FactoryFlow360: committed locally, not pushed; nityagati-web: uncommitted):** FactoryFlow360:
  `CLAUDE.md`, `backend/.env.example`, six files in
  `backend/app/api/`, four in `backend/app/schemas/`, four in `backend/scripts/`, `docs/CHANGELOG.md`,
  `docs/backend/database_workflow.md`; new `backend/app/core/route_classification.py`, `backend/app/core/script_guard.py`,
  `backend/openapi/`, `backend/scripts/export_openapi.py`, `backend/scripts/compare_openapi.py`, four test packages,
  `docs/backend/openapi_contract.md`, `docs/backend/web_erp_backend_readiness.md`. nityagati-web: this tracker and
  ADR-0009 (§7.1, §7.2, §7.3, §8, §12.3, §17.5, new §22).
- **Verification performed:** full backend suite before 2046 passed / 579 skipped / 0 failed and after 2579 passed /
  579 skipped / 0 failed; new suites under the pinned FastAPI 0.136.3 in a throwaway environment (432 passed, 1 skipped
  by design; isolation 100 passed); contract-validator mutation check; `git diff --check`. Disposable local databases
  only; no production access.
- **Outstanding issues:** blockers RK-01, RK-21, RK-26; new RK-35 to RK-37; Step 0 owner actions; O24, O26, O27, O28,
  O31, O32 and the O20 number source open.
- **Decisions needed from the owner:** review and commit approval for steps 1–5 (given 2026-12-10); whether and when
  to push the six local commits; authorization for the next step.
- **Recommended next task:** the owner's Step 0 actions and authorization of §B.1 step 6 or step 7.
- **Repository heads at end of session:** FactoryFlow360 `develop` at `d80cfab`, six commits ahead of `origin/develop`
  (`fd896cb`), not pushed; no release or deployment; nityagati-web `develop` at `a91f904` (ADR and tracker untracked);
  nityagati-workforce `c761c6b` (clean).
- **Context to resume:** this tracker §B.1, then ADR-0009 §22 and FactoryFlow360
  `docs/backend/web_erp_backend_readiness.md`.

#### 2026-12-10 — Session 5 (planning only)

- **Last completed task:** WEB-004 (gate W0 accepted by the owner, S6) and WEB-001.
- **Current task and exact progress:** W0 recorded in ADR-0009 (status; §2 S6, C32–C36; §3 D25; §14.2 acceptance record
  Q1–Q4; §19 statuses; §6.4.5 O31 investigation; F-24; W1b steps 0 and 13; §13.8 execution unauthorized; §8 pointer to
  §B.1) and in this tracker (§A.2, §B, new §B.1 implementation sequence, tasks, decisions, risks). WEB-221 (O31 usage)
  in progress. **Backend implementation awaits the owner's separate authorization.**
- **Files changed (uncommitted, not pushed):** the two documents (untracked). No other file in any repository.
- **Verification performed:** read-only search of FactoryFlow360, nityagati-web and nityagati-workforce for the
  shared-key routes; read-only VPS reading of the nginx site configuration as `claudeops`; `git diff --check`; ID and
  reference consistency checks. **No production query, test against production, migration, script, account, reset,
  drill, deployment, commit or push.**
- **Outstanding issues:** blockers RK-01, RK-21, RK-26; RK-32 unknown (WEB-222); production privileges unverified
  (WEB-218); O24, O26, O27, O28, O31, O32 and the O20 number source open.
- **Decisions needed from the owner:** authorization to begin backend implementation (§B.1 step 1 onwards); Step 0 owner
  actions (WEB-218, WEB-221 remaining items, WEB-222, O20 numbers, review of the replacement procedure).
- **Recommended next task:** on authorization, §B.1 steps 1–5 in FactoryFlow360 (no runtime behaviour change), one
  sprint at a time; in parallel, the owner's Step 0 actions.
- **Repository heads at end of session:** `nityagati-web` `develop` at `a91f904` (plus the two untracked files);
  `FactoryFlow360` `develop` at `fd896cb` (clean); `nityagati-workforce` at `c761c6b`; production checkout `4d85c94`.
- **Context to resume:** this tracker §F, §B.1, §C (WEB-218 to WEB-222), then ADR-0009 §2, §14.2, §19.

#### 2026-12-10 — Session 4 (planning only)

- **Last completed task:** WEB-002 extended (platform authentication, privilege model, worker re-enrolment, read-only VPS
  checks).
- **Current task and exact progress:** WEB-001. ADR-0009 fifth revision applies the owner's five clarifications (S5):
  C26–C31; platform audience and token acceptance table; database roles and privileges (§13.9) with owner-run read-only
  re-verification and AC-DB; script execution boundary (§13.10); reset replacement procedure and Workforce recovery;
  exact drill specification; W0 checklist (§14.2); W1b steps 0–14; BE-16, BE-17; O29, O30 decided; O31, O32 opened.
  Tracker updated. **Awaiting explicit W0 acceptance.**
- **Files changed (uncommitted, not pushed):** the two documents (untracked). No other file in any repository.
- **Verification performed:** code reading as listed in WEB-002; matrix regenerated (177 routes; platform rows name
  their credential); read-only VPS commands as `claudeops`; `git diff --check`. **No tests run. No production query. No
  privilege change. No script run. No reset. No drill. No account created.**
- **Outstanding issues:** blockers RK-01, RK-21, RK-26; RK-32 unknown; W0 not accepted; O24 open.
- **Decisions needed from the owner:** W0 acceptance (checklist W0-1 to W0-14); then O24, O26, O27, O28, O31, O32 and the
  O20 number source.
- **Recommended next task:** owner W0 decision; then WEB-218 (read-only privilege re-verification by the owner) and the
  FactoryFlow360 backend tasks in W1b order.
- **Repository heads at end of session:** `nityagati-web` `develop` at `a91f904` (plus the two untracked files);
  `FactoryFlow360` `develop` at `fd896cb` (clean); `nityagati-workforce` at `c761c6b`; production checkout `4d85c94`.
- **Context to resume:** this tracker, then ADR-0009 §2, §6.4.3, §13.4, §13.8–13.10, §14, §15, §19.

#### 2026-12-09 — Session 3 (planning only)

- **Last completed task:** WEB-002 extended (reset investigation for O26; read-only VPS inspection).
- **Current task and exact progress:** WEB-001. ADR-0009 fourth revision applies the owner's eight final corrections
  (S4): C7 withdrawn (O24); C19–C25; token audiences and route classes; WORKER remediation plan; staff permission and
  protected histories; demo identities; reset safeguards with Bullet Bricks protection; primary versus supplementary
  evidence; restore-drill plan; gates revised; AC-WRK; Appendix A regenerated. Tracker updated. **Awaiting explicit
  acceptance of W0.**
- **Files changed (uncommitted, not pushed):**
  - `nityagati-web/docs/decisions/0009-customer-web-erp-v1.md` (untracked; revised)
  - `nityagati-web/docs/roadmap/customer-web-erp-progress.md` (untracked; revised)
  - No other file in any repository. Generator scripts and matrix sources kept in the session scratchpad.
- **Verification performed:** route introspection re-run for token types and roles (177 routes); reading of the reset
  services, repository, schemas, Platform Admin dependency, Flutter reset screens and tests (not run); read-only VPS
  commands as `claudeops` (`.git/HEAD`, Compose structure lines, `nproc`, `free`, `df`, `uptime`, directory listings);
  local `git` comparison of `4d85c94` with `fd896cb` (no backend or frontend difference); `git diff --check` on both
  documents. **No tests run. No reset run or modified. No restore drill. No database, Docker, environment file or
  backup accessed. No account created.**
- **Outstanding issues:** blockers RK-01, RK-21, RK-26; W0 not accepted; O24 open, so nothing can be deployed.
- **Decisions needed from the owner:** accept W0 (final designs of O2, O20, O21, O23; O25 plan; restore-drill plan);
  then O24, O26, O27, O28, O29, O30 and the O20 number source (§D.2).
- **Recommended next task:** owner W0 decision. After acceptance: WEB-005 documentation; in FactoryFlow360, WEB-209
  (BE-13), WEB-204 and WEB-214 (reset safeguards, Bullet Bricks protection), WEB-213 (WORKER evidence and observe
  release), WEB-201 and WEB-202, WEB-101/102; owner schedules WEB-208.
- **Repository heads at end of session:** `nityagati-web` `develop` at `a91f904` (plus the two untracked files);
  `FactoryFlow360` `develop` at `fd896cb` (clean); `nityagati-workforce` at `c761c6b`; production checkout `4d85c94`.
- **Context to resume:** this tracker, then ADR-0009 §2, §6.4, §12.3, §13, §14, §15, §19 and Appendix A.

#### 2026-12-09 — Session 2 (planning only)

- ADR-0009 third revision (C13–C18; access gate; allow-list; matrix; reset design; Bullet Bricks verification; restore
  drill before W1b; acceptance criteria; CORS correction). Verification: route introspection, reset table coverage,
  Workforce API usage, python-jose `aud` check, `git diff --check`. No tests run; no production access.

#### 2026-12-09 — Session 1 (planning only)

- ADR-0009 revised for C12 (shared production, Nityagati Demo, no separate demo environment); risk assessment; gates
  W1a/W1b; this tracker created. Verification: static code scans at `fd896cb`; `git diff --check`. No tests run.

### F.3 Commands to resume

Run from the workspace folder that contains the repositories:

```bash
git -C nityagati-web status -sb
git -C nityagati-web log --oneline -5
git -C FactoryFlow360 status -sb
git -C FactoryFlow360 log --oneline -5
git -C nityagati-workforce log --oneline -3
# Backend and Flutter changes since the last recorded head (replace fd896cb with the head in the latest handoff):
git -C FactoryFlow360 log --oneline fd896cb..HEAD -- backend/ frontend/
# Workforce changes since the last recorded head:
git -C nityagati-workforce log --oneline c761c6b..HEAD
```

Production checkout (read-only; from PowerShell use the Windows client, because Git Bash's `ssh` cannot reach the
Windows SSH Agent):

```powershell
& "$env:SystemRoot\System32\OpenSSH\ssh.exe" -T -o BatchMode=yes nityagati-claude 'cat /opt/factoryflow360/.git/HEAD'
```

If backend routes changed, regenerate ADR-0009 Appendix A from the application object before relying on it, and log
the change in §G.3.

Reading order: this tracker → [ADR-0009](../decisions/0009-customer-web-erp-v1.md) →
[status.md](../project/status.md) → `AGENTS.md` → FactoryFlow360 `CLAUDE.md` and `docs/AI_CONTEXT.md` (for backend
work).

---

## G. Parallel Flutter development and cross-project compatibility

### G.1 Working rules

- The owner may pause Web ERP work at any **safe checkpoint** to debug, improve or test the Flutter ERP. A safe
  checkpoint is: no uncommitted Web ERP change left half-done without a handoff entry, the tracker updated (§F.2), and
  no production change in progress.
- Flutter work is **not** part of a Web ERP milestone and is not tracked as a WEB task. Only its effects on the Web ERP
  are recorded here (§G.3).
- Resuming Web ERP work starts with §F.3 and §G.3; completed tasks are not repeated. If a Flutter or backend change
  invalidates a completed task, reopen that task with a note rather than redoing silently.
- Web ERP changes must not break the Workforce app or the Flutter ERP's non-WORKER use (C14): backend changes are
  additive except those approved (token cut-off, WORKER remediation, reset protection); every change to a route,
  schema, rule or response used by Flutter or Workforce needs AC-FLT (WEB-505) before release.
- A new backend route, from any project, must be added to the route class table (and Appendix A) before any token may
  use it.
- Backend fixes made for Flutter may close Web ERP items (for example BE-3); record that here and update the task.

### G.2 Cross-project dependencies

| Web ERP item | Backend (FactoryFlow360) | Flutter / Workforce impact | Check |
|---|---|---|---|
| WEB-101 response models | `app/api/*`, `app/schemas/*` | None if bodies unchanged | Compare responses; AC-FLT |
| WEB-201 token audiences and gate | `core/security.py`, `dependencies/auth.py`, `services/auth_service.py`, `api/auth.py`, `core/config.py` | Mobile tokens gain `aud`; neither app parses token claims [I: no JWT library in either `pubspec.yaml`, no token decoding in either `lib/`]; tokens without `aud` stop working after the cut-off | AC-FLT-4, AC-AUTH-7 |
| WEB-202 allow-list | Migrations, platform-admin route, privilege scripts | None | Privilege verification |
| WEB-204 reset coverage | `repositories/organization_purge_repository.py` | Self-service reset in Flutter now succeeds where it failed and removes adjustment history | AC-RST |
| WEB-209 script guard | `backend/scripts/*`, `core/config.py` | Developers set `APP_ENVIRONMENT=local` to seed or reset | Local check |
| WEB-213 WORKER remediation | `dependencies/auth.py` | WORKER loses ERP routes; Workforce routes unchanged | AC-WRK; Workforce regression |
| WEB-214 reset safeguards | Purge repository, reset and deletion services, schemas | Flutter reset page: protected organizations refused; new `confirm_organization_id` field (coordinated Flutter release) | AC-RST-7 to 10; Flutter test |
| WEB-501 IST date | Services using `date.today()` | Day lock behaviour changes after midnight IST | AC-FLT; midnight tests |
| WEB-502 future-date rule | `services/permission_service.py` | Non-owner roles already cannot change the date in Flutter | AC-FLT |
| WEB-503 numbering | Voucher repositories | None | Concurrent tests |
| WEB-504 actor columns | Models, migration, services | Flutter-created vouchers gain actors | AC-FLT |
| Flutter fixes touching shared routes | Any | — | Record in §G.3; regenerate the snapshot and Appendix A |

### G.3 Flutter and backend compatibility log

Record every Flutter, Workforce or backend change made outside the Web ERP plan that could affect it.

| Date | Repository and commit | Change | Affects Web ERP? | Action |
|---|---|---|---|---|
| — | — | Baselines: FactoryFlow360 `fd896cb`, nityagati-workforce `c761c6b`, production checkout `4d85c94` (2026-12-09) | — | — |
| 2026-12-10 | FactoryFlow360 working tree on `fd896cb` (uncommitted) | §B.1 steps 1–5: OpenAPI export and documentation, script guard, route table, isolation tests. Response bodies unchanged | Yes: provides the contract snapshot and route table | Regenerate `apps/erp` types from `backend/openapi/openapi.json` once committed |
| 2026-12-20 | FactoryFlow360 `58018a6` (`v3.17.0-shared-key-retirement`) | §B.1 steps 1–5 and O31 **deployed** (owner-confirmed); release closure open | Yes: production serves this contract; the five shared-key routes are gone | Regenerate the OpenAPI baseline under approval C (WEB-220) |
| 2026-12-20 | Flutter ERP in use; no code change | **Bullet Bricks initial functional pilot completed** (owner-reported): ledger balances, sales, purchases, receipts, payments, journal vouchers, stock, and worker login, requests and approvals PASS; Production assumed PASS, not tested; Attendance not reverified. Not a comprehensive certification. Nityagati is the primary system for new Bullet Bricks transactions from this date. Record: FactoryFlow360 `docs/audits/AUDIT_TRACKER.md` | Not a Web ERP milestone. It does not satisfy WEB-802, WEB-803, W2 or AC-FLT, and Bullet Bricks stays outside Web ERP development (C12, C17) | None |

### G.4 Compatibility checks before resuming Web ERP work

1. List FactoryFlow360 and nityagati-workforce commits since the last recorded heads (§F.3).
2. For each backend change: does it alter a route, schema, permission or rule the Web ERP uses or plans to use, or add
   a route? If yes, log it in §G.3, regenerate the OpenAPI snapshot and Appendix A when they exist, and re-run the web
   type-check.
3. For each new migration: note it; confirm it has been applied in production before relying on it; check whether it
   adds an organization-scoped table that the reset must classify (BE-11 guard).
4. For each Workforce change: does it call a new backend route? If yes, update the WORKER permitted set (BE-14) and
   Appendix A's "Workforce uses".
5. Update affected task statuses.
