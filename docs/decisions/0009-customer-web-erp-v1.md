# ADR-0009 — Customer Web ERP (`apps/erp`): direction, v1 scope, delivery and the production-data gate

- **Status:** **Accepted as gate W0 on 2026-12-10** (fifth revision; approval S6), with the qualifications in §14.2.
  **W0 is architecture approval only.** It does not authorize implementation, releases, migrations, database privilege
  changes, production queries, tests against production, script execution, account creation, resets, the restore drill,
  deployments, or any DNS, Cloudflare, VPS or CORS change. Each needs its own separate authorization; backend
  implementation starts only after the owner authorizes it. Decisions in §2 are confirmed, each with its approval.
  Proposals marked **[P]** that W0 accepted are the target design; anything marked **[Open]** remains undecided.
- **Implementation progress:** §22 (steps 1–5 implemented, tested, reviewed and committed to FactoryFlow360's
  `develop` on 2026-12-10; pushed to `origin/develop` on 2026-12-18; not released). O31 retirement (C37, step 12)
  implemented and tested locally on 2026-12-18, independently reviewed (pass with findings) and corrected (§22.7);
  committed on 2026-12-18 (FactoryFlow360 `427585a`, nityagati-web `9c89a94`) and pushed to `origin/develop` the same
  day; not released.
- **Covers:** `apps/erp` in this repository, and the FactoryFlow360 backend work it depends on.
- **Progress tracking:** [docs/roadmap/customer-web-erp-progress.md](../roadmap/customer-web-erp-progress.md) is the
  durable task, decision, risk and session-handoff record for this work. This ADR records decisions; the tracker
  records progress.
- **Builds on:** ADR-0001, 0002, 0004, 0006, 0007, 0008; FactoryFlow360 `docs/architecture/Nityagati/`:
  *Product & Application Architecture v1* §15, §17, §22–26, §38; *API & Application Integration Architecture v1*
  §7–8, §13, §19, §21–24, §26–36, §39, §49; *Authentication & Session Model v1*; *Implementation & Transition Plan v1*
  §11–12, §21, §25 and Phase 4.
- **Supersedes (from W0):** ADR-0005's interim hand-written client, for `apps/erp` only. The Console keeps
  ADR-0005 until it adopts generated types.
- **Platform records needed (proposed, FactoryFlow360 `docs/decisions/decision_log.md`):** (1) the Customer Web ERP
  decisions in §2; (2) the Platform Admin namespace as built (§17.2); (3) versioning of routes that extend the ERP
  (§17.3).

**Labels**

| Label | Meaning |
|---|---|
| **[I]** | Existing implementation, verified by reading code at FactoryFlow360 `fd896cb`, nityagati-web `a91f904` and nityagati-workforce `c761c6b` (2026-12-09), by introspecting the FastAPI application object locally (Appendix A), or by read-only inspection of the production VPS as `claudeops` (§1). No test was run for this ADR |
| **[Doc]** | Existing documented decision or record (source cited) |
| **[Confirmed]** | Decision confirmed by the project owner; the approval is identified in §2 |
| **[P]** | Proposed decision. Requires approval; open until then |
| **[Open]** | Unresolved. Options are listed; nothing is decided |
| **[A]** | Assumption, not verified |

## 1. Context

- The Management Console is released (`admin-v1.0.0`). It proved the React + Vite + Mantine stack, Cloudflare Pages
  hosting with automatic deployment from `develop`, security headers, production CORS and the release procedure.
  [Doc] [status.md](../project/status.md), [deployment.md](../management-console/deployment.md)
- The Flutter ERP is implemented and in manual pilot testing. [Doc]
- `apps/erp/` does not exist. [I] Creating it needs an approved plan. [Doc] `AGENTS.md`,
  [web-erp/README.md](../web-erp/README.md)
- One backend serves the Flutter ERP, the Workforce Android app and the Console: 42 routers, 175 business routes plus
  `GET /health` and `GET /health/db`, business logic in the Service layer. [I] FactoryFlow360 `backend/app/main.py`;
  every route is listed in Appendix A.
- **Production checkout [I, VPS read 2026-12-09]:** `/opt/factoryflow360` is at `4d85c94` (tag
  `v3.16.0-db-role-separation`). It has no `backend/` or `frontend/` difference from `fd896cb`, so Appendix A describes
  the deployed code. That the running containers were built from this checkout is [A].
- **Production host [I, VPS read 2026-12-09]:** 1 vCPU, about 3.9 GB memory (about 3.2 GB available), 2 GB swap, 48 GB
  disk with 43 GB free. The Compose file defines `db` (`postgres:17`, volume `postgres_data`, no published port),
  `backend` (published on `127.0.0.1:8000` only) and `migrator`, with **no CPU or memory limits**.
- Production has one PostgreSQL database. Bullet Bricks was onboarded on it as Customer #1 [Doc] FactoryFlow360
  `docs/backend/database_workflow.md`. A **Nityagati Demo** organization exists in the same database; a test sale was
  recorded in it during the role-separation release [Doc] FactoryFlow360 `docs/backend/production_deployment.md` §48.
  Bullet Bricks uses the Flutter ERP in its pilot, so its data changes every working day [Doc].
- Isolation between organizations is enforced only in application code. [I] No row-level security policy, trigger or
  database function exists in the migrations or privilege scripts, and `backend/scripts/apply_db_privileges.sql:344`
  grants the runtime role `factoryflow_app` `SELECT, INSERT, UPDATE, DELETE` on all tables (with `UPDATE` and `DELETE`
  revoked again on `platform_audit_events`, line 352). The script was applied in production [Doc]
  `docs/backend/production_deployment.md` §48.

## 2. Confirmed decisions [Confirmed]

**Approval sources**

| Ref | Approval |
|---|---|
| S1 | Owner instruction "Update ADR-0009 for the Nityagati Customer Web ERP", 2026-12-09 (15:16 UTC), confirmed decisions 1–11 |
| S2 | Owner instruction "Customer Web ERP — ADR-0009 Revision and Long-Term Progress Tracker", 2026-12-09: "I do NOT want a separate demo backend or a separate demo database" |
| S3 | Owner review of the second revision, 2026-12-09: architecture accepted in principle; "C12 is confirmed"; requirements 1–10 |
| S4 | Owner review of the third revision, 2026-12-09: approves the overall architecture and the direction of C12–C18, O1, O2, O20, O21 and O23, subject to final corrections 1–8 |
| S5 | Owner review of the fourth revision, 2026-12-10: approves O2, O20, O21, O23, the O25 remediation plan and the restore-drill approach in principle, subject to final clarifications 1–5 |
| S6 | Owner acceptance of the fifth revision as gate W0, 2026-12-10: checklist items W0-1 to W0-14 accepted, subject to qualifications 1–4 (§14.2) |
| S7 | Owner decision on O31, 2026-12-18: retire all five shared-key routes; keep the OWNER self-service reset and Console provisioning; keep the deletion service dormant; documentation-first local implementation authorized. Commit, push, release and any production change (including removal of the two production keys) are not authorized |
| S8 | Owner approval of the WEB-007 development plan (`docs/web-erp/development-plan.md`), 2026-12-25: plan decisions P-1 (local development before W1b), P-2 (local sign-in only through the Web ERP sign-in route; no mobile-login adapter) and P-3 (C33 gates the production release, not local implementation), and O14, O17 and O18 accepted. Clarification A: local development and automated tests use a local backend and synthetic local data; no separate deployed demo backend or database; local results do not replace Nityagati Demo acceptance after W1b. Clarification B: the local development CSP allows `http://localhost:8000`; the production CSP allows `https://api.nityagati.com` and never localhost. Sprint F1 authorized (local only; no commit, push or deployment) |
| S9 | Owner decisions for sprint F4 (the application shell), 2026-12-25: F4 is built before F3 against a session interface, tested with a fake session; the running app shows no shell until F3 provides sign-in. O11: designed for 1280 px, fully usable down to 1024 px, with a notice below that. The "Demo" marker recognizes Nityagati Demo by its exact name, as a visual marker only (access stays with the allow-list, C13). Sprint F4 authorized (local only) |

| # | Decision | Source |
|---|---|---|
| C1 | **Product direction.** The Web ERP will, in the long term, provide complete ERP functionality | S1 item 1 |
| C2 | **Initial release.** The first release is balanced: useful read-only office capabilities combined with essential transactions. It is neither read-only only nor full parity | S1 item 2 |
| C3 | **Independent UI/UX.** The Web ERP has its own desktop-first, web-native interface. The Flutter UI is not copied. Backend, business rules and data remain shared | S1 item 3 |
| C4 | **Target roles.** OWNER, ADMIN, MANAGER, ACCOUNTANT and SUPERVISOR. **WORKER accounts must not have Web ERP access** | S1 item 4 |
| C5 | **Deferred, not excluded.** GST, Excel/Tally import, and multiple organizations per user | S1 item 5 |
| C6 | **Application.** A separate React + Vite + TypeScript application in `apps/erp`, using the existing FastAPI backend | S1 item 6 |
| C7 | **Withdrawn — not a confirmed decision.** Automatic deployment of every `develop` push to `https://app.nityagati.com` is **unresolved** (O24). The number is kept so that references stay stable | S4 item 7 |
| C8 | **Development feedback.** The owner reviews the actual live interface as development progresses and gives feedback continuously | S1 item 8 |
| C9 | **Demo testing.** Initial development and testing use a demo organization and a demo account | S1 item 9 |
| C10 | **Bullet Bricks.** After explicit safety verification and approval, the Web ERP connects to the existing Bullet Bricks production organization and database used by the Flutter ERP. Both applications share the same live business data. **No duplicate Bullet Bricks database is created** | S1 item 10 |
| C11 | **Production safety gate.** Before Bullet Bricks is connected, verify: organization isolation, role authorization, transaction integrity, Flutter regression, audit history, and backup/recovery | S1 item 11 |
| C12 | **Shared production environment for demo testing.** Development and testing use the existing production FastAPI backend, the existing production PostgreSQL database and the existing **Nityagati Demo** organization, with synthetic/demo data only inside that organization. **Bullet Bricks production data stays untouched throughout development and testing.** No separate demo backend, demo database, VPS or deployment is created | S2; S3; S4 |
| C13 | **Web ERP organization allow-list.** Backend-enforced and database-backed, checked **before token issuance** and on **every authenticated Web ERP request**. **Default deny** (decides O1) | S3 item 1; S4 |
| C14 | **WORKER exclusion without breaking the Workforce app.** WORKER accounts have no Web ERP access; the Workforce app's required functionality is preserved; no blanket restriction that breaks it. A route-by-route authorization matrix is required (Appendix A). Refined by C20 | S3 item 2; S4 items 1–2 |
| C15 | **CORS is not an authorization boundary.** Backend authorization is the security boundary | S3 item 4; S4 |
| C16 | **Restore drill before W1b.** A verified restoration of a production backup into a temporary database is completed before gate W1b, under the plan required by C25 | S3 item 7; S4 item 8 |
| C17 | **Scope of the demo approval.** Approval to use Nityagati Demo does not authorize uncontrolled production experimentation or any Bullet Bricks access | S3 item 8; S4 |
| C18 | **Explicit acceptance criteria** for cross-organization isolation, Web ERP route authorization, Flutter regression testing and verification that Bullet Bricks data remains unchanged (§15) | S3 item 5; S4 |
| C19 | **Separate token audiences.** Web ERP and mobile tokens have explicit, distinct audiences. Permitted token types and roles are documented for every route. Web ERP tokens cannot call mobile-only routes; mobile tokens cannot call Web ERP-only routes. The allow-list and the role are checked on every Web ERP request | S4 item 1 |
| C20 | **WORKER over-permission is a security issue in its own right.** A remediation plan exists before W1b; it preserves the Workforce app's required functionality and removes unnecessary ERP permissions from WORKER accounts. It is not silently deferred | S4 item 2 |
| C21 | **Distinct Platform Staff permission.** Granting or revoking Web ERP access requires `MANAGE_ORGANIZATION_WEB_ACCESS`; being an active Platform Staff account is not enough. History is append-only and protected from modification and deletion by ordinary application credentials | S4 item 3 |
| C22 | **Demo test identities.** The six-account matrix (§13.2) is approved as a design. Accounts use dedicated test identities and controlled authentication numbers, never arbitrary personal or customer mobile numbers. No account is created until separately approved | S4 item 4 |
| C23 | **Primary safeguards for Bullet Bricks.** Access prevention, automated database isolation tests and operational audit evidence are the primary safeguards. Fingerprints are supplementary only | S4 item 5 |
| C24 | **Reset safeguards.** Every reset explicitly identifies its target organization, and a hard safeguard prevents resetting Bullet Bricks | S4 item 5 |
| C25 | **Restore-drill plan first.** Before the drill is executed, its isolation, credentials, storage, network exposure, resource impact and cleanup are documented (§13.8). The drill must not put the live production database or services at risk | S4 item 8 |
| C26 | **Approved in principle:** the designs of O2, O20, O21 and O23, the O25 WORKER remediation plan and the restore-drill approach. They become final with W0 | S5 |
| C27 | **Platform authentication boundary.** Platform-only routes have their own token audience or an equivalent strong boundary. Tokens without an audience are accepted **only on permitted mobile routes** and only during the 24-hour transition. Web ERP and platform endpoints reject tokens without an audience and tokens with the wrong audience | S5 item 1 |
| C28 | **Database privilege separation.** The runtime application role is neither a superuser nor a database or table owner. Runtime, migration and platform-administration privileges are separate and documented. It is demonstrated that the runtime role cannot alter or delete allow-list audit history. This work is coordinated with the existing PostgreSQL privilege-separation work | S5 item 2 |
| C29 | **O26 stays open.** A replacement procedure (controlled reset and recovery, including Workforce consequences and recovery of worker profiles) is documented before Bullet Bricks' self-service reset is removed. Protection covers both organization reset and deletion | S5 item 3 |
| C30 | **Script execution boundary.** Only the owner, using the `mukesh` administrator account, executes the permission-grant and reset-protection scripts. Claude does not execute them and does not obtain the credentials needed to do so (decides the mechanism of O29) | S5 item 4 |
| C31 | **Restore-drill specifics.** A read-only Backblaze B2 key, a separate Docker Compose project, an internal-only network and no published ports; the temporary directory, ownership, permissions, cleanup verification and resource limits are specified (§13.8) (decides O30) | S5 item 5 |
| C32 | **W0 accepted; architecture approval only.** No implementation or production action is authorized by W0; backend implementation waits for separate authorization | S6 |
| C33 | **Database role model is the target design** (W0-5). Current production privileges remain unverified; the three read-only checks of §13.9 are reviewed before any database privilege change | S6 qualification 1 |
| C34 | **Reset protection model accepted in principle:** every organization protected by default, Nityagati Demo explicitly resettable. O26 stays open. Bullet Bricks' existing reset functionality is not removed, and production reset protection is not changed, until the replacement recovery procedure (§13.4.3) has been reviewed and separately approved. **Clarified by C37 (S7):** "Bullet Bricks' existing reset functionality" is the OWNER self-service reset of the owner's own organization; the shared-key cross-organization reset route is a different capability and is retired | S6 qualification 2 |
| C35 | **Shared-key routes:** O31 stays open. Their usage and dependencies are investigated first; production keys are not unset until their usage is established; their retirement or replacement is resolved before W1b completes. **Resolved by C37 (S7, 2026-12-18)**; the production keys stay set until a separately approved release and key removal | S6 qualification 3 |
| C36 | **Restore drill:** the plan is accepted; execution remains unauthorized. RK-32 is resolved, by verifying the earlier Stage 23 containers, volumes and networks, before any new drill | S6 qualification 4 |
| C37 | **O31 decided: retire all five shared-key routes** (§6.4.6): the four `PLATFORM_ADMIN_API_KEY` routes (reset preview, reset, deletion preview, deletion) and `POST /organization-provisioning` (`ORGANIZATION_PROVISIONING_API_KEY`). The OWNER self-service reset of the owner's own organization stays; the shared-key cross-organization reset is retired. Platform Staff Console provisioning stays, with its durable audit event. The script workflow (`provision_organization.ps1`, used by the owner on 2026-09-07 to create Nityagati Demo) is retired; the Console always generates the owner password, so a caller-chosen owner password is not replaced. The reset, deletion and provisioning services, their schemas and the purge repository stay; deletion stays dormant for a possible later Platform Staff capability (F-20 unresolved, not fixed here). No audit record is deleted. Removing the routes is an approved exception to §21. Local implementation is authorized (§22.7); commit, release and removal of the production keys each need separate approval | S7 |

**Why C7 is withdrawn.** S1 item 7 asked that every push to `develop` "should automatically build and deploy the Web ERP
to `https://app.nityagati.com`". The owner has stated (S4 item 7) that this statement is **not** approval for automatic
production deployment of every `develop` commit. How and when Web ERP builds are deployed, and to which hostname, is
therefore open (O24). No Web ERP build is deployed or promoted until O24 is decided; O24 does not govern backend releases. C8 (owner reviews the live interface) still stands;
O24 must provide a way to meet it.

Notes:

- C4 replaces the interim wording "the same roles … as the Flutter ERP": WORKER is excluded.
- C1 and C3 refine [web-erp/README.md](../web-erp/README.md) ("for office and desktop use") and Transition Plan §11
  ("intended primarily for office users"): office use remains the expected emphasis, but no longer limits scope.
- **C12 as limited by C17.** C12 permits controlled development testing inside Nityagati Demo only, under the rules of
  §13 and the gates of §14. It does not permit: exploratory or unreviewed changes to the production backend, database
  or configuration; scripts, bulk loads or ad hoc SQL against production; tests that write outside Nityagati Demo; or
  any Web ERP use of, or test against, Bullet Bricks. Each production backend release, configuration change and
  production query still needs its own owner approval.
- **C14 and C20 together.** C14 protects the Workforce app's required functionality. C20 removes WORKER's access to
  everything else. The Workforce app's routes are known (§6.4.1), so both hold.
- The owner's S4 and S5 approvals of O2, O20, O21, O23, O25 and the drill approach are approvals **in principle**.
  Their final designs are §6.4.3, §13.2, §13.1, §13.7, §6.4.4 and §13.8 of this revision; W0 accepted them as the
  target design on 2026-12-10 (S6, C32).

### Two separate controls

| | Deployment of the web application (O24) | Which organizations may use the Web ERP (C10–C13, C21) |
|---|---|---|
| What changes | The web application's code | Rows in the backend's Web ERP allow-list (§13.1) |
| Who changes it | To be decided (O24) | Only a Platform Staff account holding `MANAGE_ORGANIZATION_WEB_ACCESS`, with a recorded reason, after owner approval |
| Organizations reachable | None before W1b; Nityagati Demo only from W1b | Nityagati Demo from W1b; Bullet Bricks only after W2 and explicit owner approval |
| Reversible by | Rolling back a deployment | Revoking the organization's allow-list entry (§14.7) |

A deployment can never give the Web ERP access to any organization: the backend issues Web ERP tokens only to
allow-listed organizations (C13). CORS plays no part in that decision (C15).

## 3. Decisions at a glance

| # | Decision | Label |
|---|---|---|
| D1 | `apps/erp` is a separate SPA with its own hostname, login, token key and deployment, sharing only the backend | [Confirmed] C6; [Doc] ADR-0001, ADR-0008 |
| D2 | Stack: React + Vite + TS, React Router, TanStack Query, React Hook Form + Zod, Mantine 9 | [Confirmed] C6; [Doc] ADR-0002, ADR-0007 |
| D3 | Independent desktop-first web UI; Flutter is a functional reference only | [Confirmed] C3; principles [P] (§5) |
| D4 | Same customer endpoints as Flutter; no web-only business logic | [Doc] API Arch §49; web-erp/README.md |
| D5 | `openapi-typescript` generated types, committed, with a thin hand-written transport | [Doc] API Arch §23, §49 |
| D5a | Generated types live in `apps/erp`; no `packages/` in v1 | [P] (§7.4) |
| D6 | Customer JWT, 24 hours, no refresh | [I], [Doc] |
| D6a | Web token in `sessionStorage` | [P] |
| D7 | Organization context only from the token and live membership; no selector | [I]; [Confirmed] C5 |
| D8 | Roles OWNER, ADMIN, MANAGER, ACCOUNTANT, SUPERVISOR; WORKER denied on the web; Workforce functionality preserved | [Confirmed] C4, C14, C20; design (§6.4) approved in direction (S4) |
| D9 | Backend readiness work BE-1 to BE-15 (§8) | [P]; required by the gates in §14 |
| D10 | Voucher actor columns and a durable change history | [P] (§9); verified by C11 |
| D11 | HTML print views from API data; client-side CSV | [P] (§10) |
| D12 | CSP and headers from the Console; CORS and 429 CORS for the web origin as browser configuration only | [P] (§11); [Confirmed] C15 |
| D13 | Hosting on Cloudflare Pages at `app.nityagati.com`; **deployment trigger and production promotion unresolved** | Hosting [P]; trigger [Open] O24 |
| D14 | Shared production backend and database; Nityagati Demo organization for development and testing; Bullet Bricks untouched | [Confirmed] C12, C17 |
| D15 | Database-backed Web ERP organization allow-list, default deny, managed only with `MANAGE_ORGANIZATION_WEB_ACCESS` | [Confirmed] C13, C21; design (§13.1) approved in direction (S4) |
| D16 | Gates W0, W1a, W1b, W2, W3 (§14) | C11, C16, C25 [Confirmed]; sequence and contents [P] |
| D17 | Platform Admin namespace recorded as built (`/platform-admin/*`) | [P] (§17.2) |
| D18 | Token audiences `nityagati-erp-mobile` and `nityagati-erp-web`; route classes; per-route token types and roles (Appendix A) | [Confirmed] C19; design [P] (§6.4.3) |
| D19 | Reset safeguards: coverage, explicit target, reset protection for Bullet Bricks, durable reset record (BE-11, BE-15) | [Confirmed] C24; design [P] (§13.4) |
| D20 | Acceptance criteria AC-ISO, AC-AUTH, AC-WRK, AC-FLT, AC-BB, AC-RST, AC-DR | [Confirmed] C18; contents [P] (§15) |
| D21 | WORKER mobile remediation (BE-14) | [Confirmed] C20; plan approved in principle (C26) (§6.4.4) |
| D22 | Platform Staff tokens carry their own audience `nityagati-platform-staff`; API-key routes reviewed (O31) | [Confirmed] C27; design [P] (§6.4.3) |
| D23 | Database roles: runtime, migration and administration privileges separated and verified (§13.9) | [Confirmed] C28; additions [P] |
| D24 | Permission-grant and reset-protection scripts run only by the owner as `mukesh` (§13.10) | [Confirmed] C30 |
| D25 | Backend implementation sequence for BE-1 to BE-17, recorded in the tracker (§B.1) | [P]; implementation needs separate authorization (C32) |
| D26 | O31: retire the five shared-key routes; the OWNER self-service reset and Console provisioning stay; deletion stays dormant (§6.4.6) | [Confirmed] C37; local implementation authorized; release separately |

## 4. Product scope

### 4.1 Status definitions

- **Ready:** the API exists with response schemas, the backend enforces the rules, and no decision is open.
- **Partly ready:** the API exists; it needs additive backend work (response schemas) or a web-side dependency
  (print view, CSV).
- **Blocked:** needs a backend change or an owner decision that closes an integrity or security gap.
- **Deferred:** out of v1 by decision or proposal.

The Flutter column identifies **functionality**, not screens to copy (C3). Every row additionally depends on the Web
ERP access gate (BE-9, BE-10; §6.4, §13.1) before it can be used against the shared production backend. Appendix A
lists every route with its guard, its permitted token types and its permitted roles.

### 4.2 Module mapping

| Flutter feature (functional reference) | Backend API [I] | Status | Required before web | Wave [P] |
|---|---|---|---|---|
| `auth`, `settings/change_password` | Web ERP sign-in (new, §6.4.3), `GET /auth/me`, `PATCH /users/{id}/password` (own password; current password required) | Partly ready | BE-9, BE-10 | A |
| `permissions` (own) | `GET /permissions/me` | Ready | — | A |
| `home` (dashboard) | `GET /dashboard`, `GET /dashboard/cash-flow`, `GET /pending-orders` | Partly ready | Response schemas (BE-1) | A |
| `books`: day book, ledger, trial balance, P&L, balance sheet, cash flow | `/reports/day-book`, `/reports/trial-balance`, `/reports/profit-loss`, `/reports/balance-sheet`, `/reports/cash-flow`, `/ledger`, `/ledger/latest` | Ready | Ledger statement print view (§10) | A |
| `outstanding` | `GET /outstanding` | Partly ready | BE-1 | A |
| Stock: `stock`, `stock_register`, `stock_summary`, `valued_stock_*`, `product_monthly_summary` | `/stock/current`, `/stock/register`, `/stock/summary`, `/stock/valued-register`, `/stock/valued-summary`, `/stock/product-monthly-summary` | Ready (`/stock/current` partly ready) | BE-1 for `/stock/current` | A |
| `parties` | `/parties` (12) | Ready | — | A |
| `products`, `units` | `/products` (12), `/units` (6), `/product-categories` (list only) | Ready | — | A |
| `ledger_master` | `/ledger-accounts` (16), `/account-groups` | Partly ready | BE-1 (5 list variants, `account-groups`) | A |
| `approvals` | `/approval-requests` (4) | Ready | — | A (view, decide) |
| `sales`, `purchases`, `receipts`, `payments` | 5 routes each (CRUD) | **Blocked** | BE-1 (`DELETE` schemas), BE-3 to BE-6; print views | B |
| `day_close` | `/day-close` (3) | **Blocked** | BE-3 | B |
| `journal`, `contra` | 5 routes each | **Blocked** | BE-1, BE-3 to BE-6 | C |
| `orders`, pending orders | `/orders` (5), `/pending-orders` | **Blocked** | BE-1, BE-3, BE-5, BE-6; order print view | C |
| `production` | `/production` (5) | **Blocked** | BE-1, BE-3, BE-5, BE-6, BE-12 (no dedicated test suite found) | C |
| Opening balance / opening stock adjustment requests (maker-checker) | Request routes under `/parties`, `/products`, `/ledger-accounts`; `/approval-requests` | Ready in API; financial effect | As transactions; BE-11 (reset) | C |
| `attendance`, `attendance_requests` | `/attendance` (4), `/attendance-requests` (4) | **Blocked** | BE-3 | C |
| `payroll` | `/salary-vouchers` (7), `POST /worker-payments` | **Blocked** | BE-3, BE-6, BE-12. [I] The create, list and detail routes are guarded only by `get_current_user` plus the transaction lock: **no role guard** | C |
| `workers`, `workforce` hub | `/workers` (8), `/worker-balances`, `/worker-outstanding` | Partly ready: view ready; worker login creation and `POST /workers/{id}/reset-workforce-password` **blocked** (generated 6-digit passwords, `worker_service.py:292`, `user_service.py:272`) | Credential policy | C (view), D (logins) |
| `users` | `/users` (7) | **Blocked** | Credential policy: `POST /users` takes an admin-chosen password with only a 6-character minimum (`schemas/user.py`); `users.mobile` is unique across all organizations (§12.3, F-09) | D |
| Permission settings | `GET`/`PUT /settings/permissions/{role}` (admin) | Ready; changes not durably audited | — | C |
| Organization profile | `GET /organization`, `PUT /organization` (owner) | Ready (`logo_url` placeholder, API Arch §33) | — | A |
| Organization data reset | `/organization/reset-preview`, `/organization/reset-business-data` (owner) | Mobile only (Appendix A) | Destructive; investigated in §13.4 | — |
| `tools`: cash counter, EMI calculator | None; cash counter stored on the device (`SharedPreferences`) | Deferred [P] | Not ERP data; would not sync | — |
| Document sharing (`share_plus`) | None | Deferred [P] | Browser print / Save as PDF instead | — |

### 4.3 Waves and the balanced v1.0 (C2)

| Wave | Content | Release |
|---|---|---|
| A | Foundation and read-only office capability: sign-in, shell, dashboard, books and reports, outstanding, stock reports, masters (view, create, edit), approvals, organization profile | v1.0 |
| B | **Essential transactions** with their print views, closed-day handling and approval requests; day close | v1.0 |
| C | Remaining transactions and operations: journals, contras, orders, production, adjustment requests, attendance, payroll, worker view, permission settings | v1.x |
| D | Users and worker login management, after the credential policy | v1.x |
| Long term | Complete ERP functionality (C1), including the deferred items in §16 | Later |

- v1.0 = Waves A + B is the proposed shape of the balanced release. [P]
- **Which transactions are "essential" is [Open] (O3).** Recommendation: sales, purchases, receipts and payments.

## 5. User interface and experience

- **[Confirmed] C3:** own desktop-first, web-native interface; no copying of the Flutter UI; shared backend, rules and
  data.
- **[Doc]** Mantine 9 is the UI library (ADR-0007).
- **[P] Principles:**
  - Desktop first: dense tables, multi-column forms, keyboard-first entry (Enter/Tab flow, quick search for party and
    product), and shortcuts for frequent actions.
  - Web-native: every page has a URL, so the owner can reference exactly what is being reviewed (C8); browser
    back/forward work; lists support sort, filter and paging where the API allows.
  - Flutter is a **functional reference**: flows, validations, permissions and the content of printed documents. Not
    its layout, navigation or widgets.
  - Shared vocabulary: voucher names, statuses and messages match the backend and Flutter.
  - A visible "Demo" marker while the signed-in organization is Nityagati Demo, so screenshots and feedback are never
    mistaken for real data. It recognizes the organization by its exact name (S9); it is never a security check.
  - Minimum supported screen width: **decided (O11, S9):** designed for 1280 px, fully usable down to 1024 px, with a
    "use a wider window" notice below that.

## 6. Authentication, session, organization context and roles

### 6.1 Login today [I]

- `POST /auth/login` takes a 10-digit mobile number and a password. It returns `access_token`, `token_type` and
  `user {id, organization_id, name, mobile, email, role, is_active}`.
- Login refuses deactivated users and organizations **before** checking the password (`services/auth_service.py`,
  `login`), then verifies the password and issues the token.
- The token carries `sub`, `organization_id`, `role`, `exp` and, when a membership exists, `membership_id`
  (`core/security.py:48`). It carries **no audience, token type or issue time**. The customer JWT lasts 24 hours. There
  is no refresh token and no server-side logout.
- `decode_token` (`core/security.py:78`) calls `jwt.decode` with the secret and algorithm only.
- `get_current_user` (`dependencies/auth.py:29`) re-checks the membership, the user and the organization on every
  request. A token that names a `membership_id` must match the authenticated user, or it is rejected with 401. Every
  customer route depends on it, directly or through a role or permission dependency (Appendix A).

### 6.2 Session [P]

- Token in `sessionStorage` under `nityagati_erp_customer_token`. The Console uses
  `nityagati_admin_platform_staff_token`. [I]
- A stored token is validated with `GET /auth/me` on load (the ADR-0003 pattern).
- One global sign-out on any token-bearing 401. A 401 on the sign-in request is a form error.
- Known v1 limits: no expiry warning; a manually opened new tab needs a fresh sign-in.
- Alternatives considered: `localStorage` (rejected: persists on shared office PCs); httpOnly cookies (rejected for
  v1: needs backend cookie auth, CSRF protection and credentialed CORS).

### 6.3 Organization context

- [I] The organization always comes from the live membership, never from the client (§12.2, F-02).
- [Confirmed] C5: one organization per user in v1.
- [I] `/auth/me` returns the user only; the organization name comes from `GET /organization` (any role).
- [P] No organization selector. The web app never sends `organization_id`. Organization context sits behind one auth
  provider, so switching (*Authentication & Session Model v1* target) can be added there later.

### 6.4 Roles, token audiences and the Web ERP access gate

#### 6.4.1 Current behaviour [I]

- `ROLE_TEMPLATE_MAP` maps OWNER and ADMIN to the OWNER template, and MANAGER, ACCOUNTANT, SUPERVISOR **and WORKER** to
  the MANAGER template (`services/permission_service.py`).
- Worker Master creates `WORKER`-role logins for the Workforce app (`services/worker_service.py`), and Workforce uses
  the same customer login (API Arch §49).
- **74 customer routes are guarded only by `get_current_user`**: `GET /auth/me` and 73 others, including the create,
  update and delete routes for sales, purchases, receipts, payments, journals, contras, orders and production, salary
  voucher creation, worker payments and attendance saving. Services add the transaction lock and ledger/stock
  visibility rules, but none of them excludes WORKER.
- Because WORKER resolves to the MANAGER template, a WORKER token also passes the 22 template-gated routes whose
  default is "allowed" (master views and operational reports), and up to 29 more if an owner widens the MANAGER
  template. The 28 role-guarded routes never list WORKER.
- **What the Workforce app calls** (nityagati-workforce `c761c6b`, `lib/`): `POST /auth/login`, `GET /auth/me`,
  `GET /api/v1/workforce/me/attendance`, `GET /api/v1/workforce/me/ledger`, and `GET` and `POST
  /api/v1/workforce/me/attendance-requests`. Nothing else.
- **The Flutter ERP has no login-level refusal of WORKER** (a search of `frontend/lib` found none). Its user screens
  exclude WORKER (`features/users/models/app_user.dart:20`: "Workforce logins are managed from Worker Master"). Whether
  any WORKER account signs in to the Flutter ERP today is **unknown** [A].
- **Consequence:** C4 is not enforced today, and WORKER can call 124 ERP routes the Workforce app never uses (§12.3
  F-21). Verified by code reading only; not tested.

#### 6.4.2 Requirements

- [Confirmed] C4, C13, C14, C19, C20 (§2). [Doc] No business rule may exist only in web code (web-erp/README.md), so
  web-side checks are UX only.
- A refusal of WORKER on **all** routes, including the Workforce routes, is rejected (C14).

#### 6.4.3 Design: token audiences, route classes and the Web ERP access gate (BE-9, BE-10) [accepted at W0 as target design]

**Token audiences (C19).**

| Audience (`aud` claim) | Issued by | Used by | Roles that can obtain it |
|---|---|---|---|
| `nityagati-erp-mobile` | `POST /auth/login` (existing route; claim added) | Flutter ERP, Workforce app | All six roles (credential checks unchanged) |
| `nityagati-erp-web` | `POST /auth/erp-web/login` (new; final path confirmed at W0) | Web ERP only | OWNER, ADMIN, MANAGER, ACCOUNTANT, SUPERVISOR, in an allow-listed organization |
| `nityagati-platform-staff` | `POST /platform-admin/auth/login` (existing route; claim added) | Management Console only | Active Platform Staff accounts (not customer users) |

- Both tokens keep the existing claims (`sub`, `organization_id`, `role`, `exp`, `membership_id`) and add `aud` and
  `iat`. Web ERP tokens require `membership_id`.
- **Decoding.** python-jose 3.5.0 rejects any token carrying `aud` when no audience is passed (verified locally:
  `JWTClaimsError: Invalid audience`). `decode_token` therefore changes to decode with `verify_aud` disabled, and
  `get_current_user` validates `aud` explicitly against the route's class. The signature still protects `aud`: a client
  cannot change its token's audience.
- **Customer tokens issued before the release** have no `aud`. During the transition they are accepted **only on routes
  whose class permits mobile tokens** ("Mobile and Web" and "Mobile only"), and only if they were issued before a
  configured cut-off (the release time), which their `exp` proves. They expire naturally within 24 hours, so no mobile
  user is signed out. After the cut-off plus 24 hours, no token without `aud` can be valid, and any is refused (401).
  A token without `aud` is **never** accepted by the Web ERP sign-in, on a "Web only" route, or as a Web ERP token.
- A future separate Workforce audience can be added the same way; not proposed for v1.

**How the 15 platform-only routes authenticate today [I].**

| Routes | Credential | Boundary today |
|---|---|---|
| 10 Platform Staff routes (`/platform-admin/auth/me`, `/platform-admin/organizations` list, detail, users, status and create, `/platform-admin/staff` list, create and status, `/platform-admin/audit-events`) | Bearer JWT from `POST /platform-admin/auth/login`, **signed with a separate secret** `PLATFORM_STAFF_JWT_SECRET_KEY` (never the customer `JWT_SECRET_KEY`), claim `scope: "platform_staff"`, 60-minute default lifetime; `require_platform_staff` re-checks that the staff account exists and is active on every request (`dependencies/platform_staff.py`, `core/security.py:82–108`) | A customer token, with or without an audience, fails the signature check; a staff token fails the customer signature check. The routes are refused with 503 if the secret is missing or weak |
| 4 Platform Admin routes (reset preview, reset, deletion preview, deletion of any organization) | Shared static key in the `X-Platform-Admin-Key` header, `PLATFORM_ADMIN_API_KEY`, compared in constant time (`dependencies/platform_admin.py`) | No bearer token is read at all. Anyone holding the key can act on any organization; 503 if the key is unset. Whether it is set in production is unknown [A] |
| 1 provisioning route (`POST /organization-provisioning`) | Shared static key `X-Organization-Provisioning-Key`, `ORGANIZATION_PROVISIONING_API_KEY` (`dependencies/organization_provisioning.py`) | As above |

C37 retires the last two rows. Once that change is released, 10 platform-only routes remain, all on the Platform
Staff token. Until then production serves all 15.

**Platform audience (C27) [P].**

- Staff tokens gain `aud: "nityagati-platform-staff"` and `iat`, and `require_platform_staff` requires exactly that
  audience **in addition to** the separate secret and `scope`. Two independent boundaries: a different signing secret,
  and an audience that no customer token can carry.
- Staff tokens without `aud` are refused from the release onwards (no transition): Platform Staff sign in to the Console
  once more after the release. Their tokens last 60 minutes, so the impact is one sign-in.
- `get_current_user` refuses any customer-secret token whose `aud` is `nityagati-platform-staff` or any value other than
  the two customer audiences (defence in depth; such a token cannot exist unless the secrets are confused).
- The two API-key mechanisms are the weakest boundary: shared static secrets, no individual identity, no audience.
  [Open] O31: retire them (unset both keys in production so the routes return 503, and move reset, deletion and
  provisioning to Platform Staff tokens with a specific permission), or keep them with the reset protection of §13.4
  as the safeguard. Recommendation: unset both keys now if unused, and retire the routes in a later release.

**Which token is accepted where [P].**

| Token presented | Mobile only | Mobile and Web | Web only | Web ERP sign-in | Platform Staff routes | API-key routes |
|---|---|---|---|---|---|---|
| `aud` `nityagati-erp-mobile` | Accepted | Accepted | 403 | Not applicable (credentials) | 401 (wrong secret, wrong audience) | Not read (key only) |
| `aud` `nityagati-erp-web` | 403 | Accepted | Accepted | Not applicable | 401 | Not read |
| Customer token without `aud`, issued before the cut-off, within 24 hours | Accepted | Accepted (as mobile only) | **401** | Not applicable | 401 | Not read |
| Customer token without `aud`, after the transition | 401 | 401 | 401 | Not applicable | 401 | Not read |
| `aud` `nityagati-platform-staff` | 401 | 401 | 401 | Not applicable | Accepted (active staff) | Not read |
| Staff token without `aud` | 401 (wrong secret) | 401 | 401 | Not applicable | **401** | Not read |
| Any other or malformed `aud` | 401 | 401 | 401 | Not applicable | 401 | Not read |

**Route classes.** Every route is in exactly one class, held in one backend table keyed by method and path template.
A test fails if any route is missing (default deny for new routes).

| Class | Mobile token | Web ERP token | Routes today (Appendix A) |
|---|---|---|---|
| Mobile and Web | Allowed | Allowed | 142 shared ERP routes (Waves A–C) |
| Mobile only | Allowed | Refused (403 `TOKEN_TYPE_NOT_PERMITTED`) | 15: the four Workforce self-service routes, the two reset routes, and the nine Wave D user and worker-login routes (until O19) |
| Web only | Refused (403 `TOKEN_TYPE_NOT_PERMITTED`) | Allowed | None among authenticated routes today. Any future web-specific route goes here |
| Platform Staff token only | Refused | Refused | 10 routes: separate secret, `scope`, and (new) audience `nityagati-platform-staff` |
| API key only | Refused | Refused | 5 routes: 4 Platform Admin key, 1 provisioning key; under review (O31) |
| Public | — | — | `POST /auth/login` (issues mobile tokens), `POST /auth/erp-web/login` (new; issues web tokens), `POST /platform-admin/auth/login`, legacy `POST /organizations`, two health checks |

**Roles.** Appendix A gives, for every route, the roles permitted with a mobile token (after the WORKER remediation,
§6.4.4) and with a Web ERP token. The existing role and permission guards stay the source of truth for roles; the gate
adds the token-type rule and the WORKER rule on top.

**Web ERP sign-in.** `POST /auth/erp-web/login` performs the same credential checks as `POST /auth/login`. Then,
**after** the password is verified and **before** any token is issued, it requires:

1. a live membership with status `ACTIVE` (no self-healing of a missing membership on this path);
2. a membership role in OWNER, ADMIN, MANAGER, ACCOUNTANT or SUPERVISOR, otherwise 403 `WEB_ERP_ROLE_NOT_ALLOWED`;
3. an `ENABLED` allow-list row for the organization (§13.1), otherwise 403 `WEB_ERP_ORGANIZATION_NOT_ENABLED`.

The role and allow-list refusals come after the password check, so they disclose nothing to someone who does not know
the password. A refused sign-in issues no token. Every attempt that passes the password check is recorded durably
(§13.1, `web_erp_sign_in_events`).

**Every request with a Web ERP token** (in `get_current_user`, which every customer route already uses):

1. `aud` is `nityagati-erp-web` and the route's class permits Web ERP tokens;
2. the live membership role is one of the five web roles;
3. the organization's allow-list row is `ENABLED`.

No cache: a role changed to WORKER, or a revoked organization, is refused on the next request.

**Every request with a mobile token:** `aud` is `nityagati-erp-mobile` (or a pre-cut-off token without `aud`), the
route's class permits mobile tokens, and the WORKER rule of §6.4.4 applies.

**Origin binding (defence in depth).** `POST /auth/login` called with the configured Web ERP `Origin` is refused, so
the browser app cannot obtain a mobile token. Browsers set `Origin` and scripts cannot change it; non-browser clients
can, so this is not a security boundary (C15). The audience and route-class checks are.

**Fail closed.** No allow-list row, a status other than `ENABLED`, an unknown or wrong audience, a missing audience
outside the mobile transition, a route missing from the class table, or any error while reading the allow-list means
refusal (401, 403, or 503 when the lookup itself fails). Never "allowed by default".

Web-side, the app also refuses WORKER after sign-in for a clear message (UX only).

#### 6.4.4 WORKER remediation plan (BE-14; C20) [P]

**Target.** A WORKER mobile token may call only what the Workforce app needs: `GET /auth/me` and the four
`/api/v1/workforce/me/*` routes (plus `POST /auth/login`, which is public). Every other customer route refuses WORKER
with 403 `ROLE_NOT_PERMITTED`. That removes WORKER from 124 routes (73 sign-in-only routes and 51 template-gated
routes); Appendix A shows each.

**Steps.**

1. **Evidence (read-only, owner-approved).** Count WORKER memberships per organization, and how many have a worker
   profile. Counts only, kept privately.
2. **Observe release.** The backend logs, without refusing, every request in which a WORKER token reaches a route
   outside the target set (route, organization, timestamp; no request body). Runs for an agreed period, proposed 7
   days. Any hit means a WORKER uses the Flutter ERP or another client.
3. **Owner decision per hit.** If a WORKER user genuinely needs ERP access, the owner changes that user's role (for
   example to SUPERVISOR) before enforcement; otherwise the access is removed.
4. **Enforcement release.** The WORKER rule is checked centrally in the same gate (one table, a column for WORKER),
   not route by route. `ROLE_TEMPLATE_MAP` keeps WORKER → MANAGER for now; after enforcement it no longer gives WORKER
   any ERP access.
5. **Acceptance:** AC-WRK and AC-FLT (§15). Rollback: redeploy the previous release.
6. **Timing:** enforcement released **before W1b** (proposed; O25).

#### 6.4.5 Shared-key routes: usage investigation for O31 (C35) [I unless marked]

**Decided 2026-12-18 (C37):** retire all five routes. This section stays as the evidence record.

Read-only investigation, 2026-12-10, of FactoryFlow360 `fd896cb`, nityagati-web, nityagati-workforce and the
production nginx configuration (read as `claudeops`). Production environment values were **not** read.

| Route group | Who calls it | Production state | Dependencies |
|---|---|---|---|
| Platform Admin key: `GET …/reset-preview`, `POST …/reset-business-data`, `GET …/deletion-preview`, `DELETE /platform-admin/organizations/{organization_id}` | **No application calls them:** not the Flutter ERP (its reset uses `/organization/reset-*`), not the Workforce app, not the Console (whose docs forbid these keys in the browser, `docs/management-console/security-and-audit.md`). Only backend tests (`tests/platform_admin/`, `tests/test_platform_admin_key_isolation.py`) and documentation describe operator use by hand | `PLATFORM_ADMIN_API_KEY` is listed among the production environment variables (`docs/backend/production_deployment.md`, `docs/ops/production.md`), so it was assumed set [Doc]. **Verified 2026-12-10: set and active** (32+ characters, not a placeholder) in the running backend [I, owner-run check; value not read]. Whether anyone has called these routes in production is unknown [A] | The reset and deletion services are shared with the self-service reset; removing the routes does not affect it |
| Provisioning key: `POST /organization-provisioning` | The operator script `backend/scripts/provision_organization.ps1` (reads the key from the operator's shell) and backend tests. The Console provisions through `POST /platform-admin/organizations` with a Platform Staff token instead | `ORGANIZATION_PROVISIONING_API_KEY` is **not** in the documented production variable list (a documentation gap). The earlier assumption that the route answers 503 was **wrong: verified 2026-12-10, the key is set and active** (32+ characters, not a placeholder) in the running backend [I, owner-run check; value not read] | `OrganizationProvisioningService` is shared with the Console route |
| Exposure | — | nginx proxies every path except the two login routes through `location /` without a rate limit, so all five routes are reachable from the internet, guarded only by the key [I] | — |

**Second investigation, 2026-12-10 (read-only, `claudeops`; no production query, no request to these routes).**

| Question | Finding |
|---|---|
| Is production running this code? | [I] The production checkout `4d85c94` has no difference from the current source in the two routers, the two dependencies and `docker-compose.yml` |
| Are the keys set in production? | **Cannot be determined by `claudeops`** [I]: `docker-compose.prod.env` is mode 600, owned by `mukesh`. The Compose file passes both variables to the backend with an empty default (`${VAR:-}`), and an empty value makes the routes answer 503. **Owner-run check, 2026-12-10** (inside the running backend container, applying the application's own empty, placeholder and 32-character tests; no value printed): **both keys are set and active**, so all five routes are live behind their keys [I] |
| What would the logs show? | [I, code: FastAPI 0.136.3 and the two key dependencies] A status code shows where a request stopped, never the key value. The request body is parsed first; the key check is a router dependency that runs next, before path and body validation. **422**: header missing (whatever the configuration), malformed JSON body (before the key check), or a correct key with an invalid organization ID or body; does not show whether the key passed. **503**: header present and the key unset, empty, a placeholder or under 32 characters (the configuration at that time). **403**: header present, key active, wrong value. **400** (POST and DELETE only): an unreadable body before the key check, or a name or phrase mismatch after it; ambiguous. **2xx**: the key passed and the operation succeeded. **404**: the key passed and the organization was not found, except a routing 404 from a `%2F`-encoded path. **409** (provisioning): the key passed; duplicate. **500**: almost always after the key passed (deletion would likely fail this way, F-20). **3xx, 499, 502, 504**: redirect, client disconnect or backend unavailable; nothing about the key. Logs cannot show who called, or whether a 422 or 400 carried a correct key |
| nginx access logs | **Not readable by `claudeops`** [I] (`www-data:adm`, mode 640). Retention: daily rotation, 14 files kept, so coverage starts about 2026-11-26 [I]. Insufficient on its own: it cannot show use between August and November. **Owner-run count, 2026-12-11:** 15 files, 6,989 lines, every file read (exit status 0), coverage 2026-11-27 to 2026-12-11: **no request to any of the five routes**, with any status, so no refused attempts either [I] |
| Backend container logs | Need Docker. No `daemon.json` and no Compose `logging:` options [I], so Docker's default keeps them without rotation since the container was created. **Owner-run count, 2026-12-11:** the container was created on **2026-12-09** (not at the 2026-12-03 cutover, as assumed), so coverage is only 2026-12-09 to 2026-12-11. 1,022 lines, including 479 access lines and 458 application lines (so stderr was read), exit status 0: **no request to the five routes, and zero reset, deletion and provisioning audit events** from the key routes [I] |
| Scheduled jobs | [I] No cron entry, systemd unit or timer readable by `claudeops` mentions the routes, headers or variables. Not searchable: `/opt/factoryflow360-ops` (backup script), `/home/mukesh`, root's crontabs |
| Application calls | [I] None: the Flutter ERP uses `/organization/reset-*`; the Console calls only the Platform Staff routes (list, create, detail, users, status) and never deletes; Workforce calls none |
| Operator scripts | [I] `backend/scripts/provision_organization.ps1` calls `POST /organization-provisioning` with the key from the operator's shell. No script calls the four Platform Admin key routes |
| Documented procedures | [Doc] `docs/backend/organization_setup.md` still names the PowerShell script as how organizations are provisioned "today" (stale since the Console gained Create Organization, `c4bcea1`, 2026-09-24). `Organization Data Reset & Deletion.md` describes the four routes as the interim mechanism for a future Platform Management Portal, which the Console has since become without adopting them; there is no step-by-step operator runbook for them. Production bootstrap used the legacy `POST /organizations` and `provision_owner.py` [Doc `production_deployment.md`] |
| Timeline | [I, git] Platform Admin key routes added 2026-08-16 (`25d514f`); provisioning key route and script 2026-09-05 (`e141659`); Console Create Organization 2026-09-24 (`c4bcea1`) |
| How Nityagati Demo was created | **Through the shared-key provisioning route** [owner-confirmed 2026-12-11]: the owner personally ran `provision_organization.ps1` on 2026-09-07 with `ORGANIZATION_PROVISIONING_API_KEY`, and it created Nityagati Demo. This is confirmed, legitimate historical use of that route. Organizations created from the Console leave a durable `ORGANIZATION_PROVISIONED` platform audit event with the staff member's email; the key route leaves only an application-log line [I], so no durable event is expected for Nityagati Demo [I, code]. The Console's audit record for it has **not** been checked |
| Alternatives already in place | Provisioning: the Console route (same service, individual staff identity, durable audit). Reset: the OWNER self-service reset, and the controlled reset procedure of §13.4.3 for protected organizations. Deletion: none (and organization deletion is likely broken by F-20) |

**Owner checks still needed (read-only; a script printing only presence states, dates and counts, never values, IP
addresses or log lines, was prepared and tested against sample lines):**

1. Variable presence in `docker-compose.prod.env`, and set or unset inside the running backend container. **Done
   2026-12-10** (inside the container): both keys active.
2. nginx access-log counts for the five routes by day and status (14-day window). **Done 2026-12-11:** none.
3. Backend container-log counts for the five routes, plus counts of key-based reset, deletion and non-Console
   provisioning audit events (window since the container was created). **Done 2026-12-11:** none.
4. In the Console: Nityagati Demo's creation date, and whether an `ORGANIZATION_PROVISIONED` audit event exists for it.
   **Answered 2026-12-11 (owner):** created by the PowerShell script on 2026-09-07 (above). The Console audit record
   has not been checked.
5. The owner's own knowledge: whether the PowerShell script or the Platform Admin key has ever been used.
   **Answered 2026-12-11 (owner):** the provisioning key was used on 2026-09-07; both keys are stored in the owner's
   password manager. Unknown: historical use of the Platform Admin key, other copies of either key, and any sharing.

**Recommendation [P] (adopted by C37 on 2026-12-18):** retire all five routes, conditional on checks 1–5
showing no current use and no workflow that depends on them.

| Route | Required now? | Recommendation |
|---|---|---|
| `POST /organization-provisioning` | No current caller; historical use confirmed (2026-09-07). The Console covers the same fields, with differences (§6.4.6) | Retire. Update `organization_setup.md`; retire `provision_organization.ps1`; remove `ORGANIZATION_PROVISIONING_API_KEY` from Compose and examples |
| `POST /platform-admin/organizations/{organization_id}/reset-business-data` | No: replaced by the OWNER self-service reset and the §13.4.3 procedure | Retire. Highest risk of the five (resets any organization by a shared key) |
| `GET …/reset-preview` | No: the self-service route has its own preview | Retire with the reset route |
| `DELETE /platform-admin/organizations/{organization_id}` | Not currently (no consumer; likely broken by F-20) | Retire with the other four, only if O31 is decided that way; retirement is not currently authorized. If organization deletion is needed later, reintroduce it as a Platform Staff capability with a specific permission and a durable audit record, after F-20 is fixed |
| `GET …/deletion-preview` | No | Retire with the deletion route |

Sequence (each step separately approved): owner checks → (optional, reversible) unset both keys in production so the
routes answer 503, as a short soft-retirement period → remove routes, dependencies, tests, Compose variables and
documentation in the §B.1 step 12 release → update the route table and Appendix A. Route removal is an exception to
§21 ("No route is renamed or removed"); the owner approved it on 2026-12-18 (C37). Unsetting the production keys was
not approved. The shared services stay: the self-service reset uses `OrganizationDataResetService`, and the Console uses
`OrganizationProvisioningService`.

#### 6.4.6 O31 retirement plan and containment options (prepared 2026-12-11; decided by C37 on 2026-12-18)

**Status.** O31 is decided (C37, 2026-12-18): option C for all five routes, without production containment. Approved:
the decision, the §21 exception, the change to reset functionality under tracker rule 12, and the documentation-first
local implementation (§22.7). Not approved: commit, push, release, option B, removal of the production keys and any
other production change; each needs its own approval. Until a release, production serves all five routes with both
keys set. The plan below is kept as written on 2026-12-11; where it differs, C37 and §22.7 apply.

**Evidence, kept apart by kind (§6.4.5):**

- **Historical:** the provisioning route has confirmed, legitimate use. The owner ran `provision_organization.ps1` on
  2026-09-07 with `ORGANIZATION_PROVISIONING_API_KEY`, and it created Nityagati Demo [owner-confirmed]. Historical use
  of `PLATFORM_ADMIN_API_KEY` is unknown.
- **Current logs:** no request to any of the five routes from 2026-11-27 to 2026-12-11 (nginx) or since 2026-12-09
  (backend) [I, owner-run]. This does not show non-use before 2026-11-27.
- **Keys:** both are active in production [I, owner-run], and both are stored in the owner's password manager
  [owner-confirmed]. Other copies, and any sharing, are not established.

**Shared by all five routes [I, FactoryFlow360 `d80cfab`]:**

- Registration: `backend/app/main.py` lines 49–50 and 127–128.
- Route class table: `backend/app/core/route_classification.py` lines 38–39 (classes `PLATFORM_ADMIN_KEY`,
  `PROVISIONING_KEY`) and 229–233; AUTH-4 test `tests/route_classification/test_route_classification.py` lines 35–39.
- OpenAPI: `backend/openapi/openapi.json` and the baseline `openapi-fd896cb.json`. Removal is a breaking change for
  `compare_openapi.py` and needs a recorded, approved exception.
- Configuration: `docker-compose.yml` lines 38 and 41, `docker-compose.env.example` lines 39 and 42,
  `backend/.env.example`, and `tests/db_privileges/test_compose_config.py`.
- No client calls any of them: not the Flutter ERP (its reset uses `/organization/reset-*`), not the Workforce app, not
  the Console (ADR-0004; `AGENTS.md` rule 2).

| Route | Code; key | Service called | Callers, tests and documents | Replacement today | Risk of removal |
|---|---|---|---|---|---|
| `GET …/reset-preview` | `api/platform_admin.py` 38–43; `require_platform_admin` (`dependencies/platform_admin.py` 61–87), `PLATFORM_ADMIN_API_KEY`, router-level | `OrganizationDataResetService.preview` (shared with the self-service preview) | Tests: `tests/platform_admin/` (authorization 5, reset 9), `tests/test_platform_admin_key_isolation.py` (4), `tests/organization_self_reset/test_self_service_reset.py` 332–337. Documents: `Organization Data Reset & Deletion.md`, Console `api-contracts.md` and `security-and-audit.md` | OWNER self-service `GET /organization/reset-preview` (own organization only). No cross-organization operator preview | Low: read-only, no caller |
| `POST …/reset-business-data` | Lines 46–57; same key | `OrganizationDataResetService.reset`, with caller-supplied `operator` text (shared with the self-service reset) | As above | OWNER self-service reset (own organization; current password and exact name); the controlled procedure of §13.4.3 for protected organizations (proposed, O26). No cross-organization operator reset, by design (§13.4.2 item 7 already excludes the key for demo resets) | Low operationally. Positive for safety: it is the only path that resets any organization by ID with a shared key. The service, the purge repository and the self-service route must stay unchanged |
| `GET …/deletion-preview` | Lines 60–66; same key | `OrganizationDeletionService.preview` | `tests/platform_admin/test_deletion.py` (6); documents as above | None | Low |
| `DELETE …/{organization_id}` | Lines 69–81; same key | `OrganizationDeletionService.delete`, its only caller (then the purge repository's platform tier) | As above | None. Organization deletion has no other path, and F-20 likely makes it fail with HTTP 500. Deactivation (Console `PATCH …/status`) stops access without deleting | The deletion capability, probably broken today, is lost. Keep the deletion service and repository dormant for a later Platform Staff capability after F-20; move their tests to service level |
| `POST /organization-provisioning` | `api/organization_provisioning.py` 37–42; `require_organization_provisioning` (`dependencies/organization_provisioning.py` 51–81), `ORGANIZATION_PROVISIONING_API_KEY`, router-level | `OrganizationProvisioningService.provision` (shared with the Console) | Script `backend/scripts/provision_organization.ps1`. Tests: `tests/organization_provisioning/` (authorization 6, provisioning 9), `tests/platform_staff_organizations/test_create_organization.py` 237–249 (asserts the old route still works), `tests/platform_audit_events/test_retrofit_integration.py` 154. Documents: `organization_setup.md` 337–396, `scripts/provision_owner.py` docstring, Console documents, ADR-0004, `AGENTS.md` | Console `POST /platform-admin/organizations` (Platform Staff token, `require_platform_staff`): same organization and owner fields, same service, operator from the staff identity, durable `ORGANIZATION_PROVISIONED` event. **Not identical:** the owner password is always generated (a caller cannot choose it), there is no scripted path, and any active Platform Staff account can create organizations (no specific permission) | Scripted provisioning and caller-chosen owner passwords are lost. Historical use is confirmed (2026-09-07); the owner should confirm that no other operator workflow depends on it |

**Boundaries kept by retirement:**

- **Audit history:** no application log line and no `platform_audit_events` row is deleted or changed. `log_audit_event`
  and the event names stay, because the self-service reset and Console provisioning still write them. The application
  log lines of past key use were never durable and are already gone for the period before 2026-12-09.
- **Tokens:** only the two shared-key classes disappear. Platform Staff tokens (C26) and customer tokens are
  unaffected. After removal, `DELETE /platform-admin/organizations/{id}` answers 405, because the Platform Staff `GET`
  shares that path; the other four answer 404.
- **Bullet Bricks:** retirement does not touch the OWNER self-service reset, reset protection (BE-15), the coverage
  guard (BE-11) or the §13.4.3 procedure. §13.4.1 lists the key reset route as existing reset functionality, so the O31
  decision should state whether C34's "existing reset functionality" covers it. **Decided (C37):** it does not. C34
  protects the OWNER self-service reset of the owner's own organization; the shared-key cross-organization reset route
  is a different capability and is retired. §13.4.2 item 7 already excluded the key.

**Regression tests for code retirement:**

1. Each of the five method and path pairs answers 404 (405 for `DELETE`), with and without the old header, including
   when a valid key is still set in the environment.
2. AUTH-4: the route table and Appendix A no longer contain the five rows or the two classes.
3. Unchanged: the self-service reset suite (13 tests) and its preview; the Console creation suite (13) and the platform
   audit tests (Console provisioning still writes `ORGANIZATION_PROVISIONED`); the BE-11 and BE-15 tests once they
   exist; AC-FLT.
4. The reset and deletion services keep their coverage through service-level tests (the former route tests moved).
5. The Compose configuration test no longer expects the two variables, and no reference to either variable or header
   remains outside the history documents.
6. OpenAPI: the snapshot is regenerated, and `compare_openapi.py` reports exactly these five removals, recorded as the
   approved exception.

**Proposed sequence (each step separately approved):**

1. **O31 decision:** retire all five, or retire some and replace others (option D). Confirm the C34 reading above.
   **Done:** C37 (retire all five; C34 reading confirmed).
2. **Optional containment** (option B) in production, after the owner exports any backend logs worth keeping.
   **Not authorized.**
3. **Documentation first:** FactoryFlow360 `organization_setup.md` (the Console is the provisioning path; the script is
   retired), `Organization Data Reset & Deletion.md`, the production documents and the changelog; nityagati-web
   Console documents, ADR-0004 and `AGENTS.md` (routes removed).
4. **Code (local, §B.1 step 12):** remove the two routers and their registration, the two dependencies, the two route
   classes and their rows, `provision_organization.ps1`, and the Compose and example variables. Keep the services, the
   schemas they use and the purge repository. Convert the tests; regenerate OpenAPI with the exception recorded.
5. **Review, commit and release**, each with its own approval. The release recreates the backend container.
6. **After release (owner, as `mukesh`):** remove both variables from `docker-compose.prod.env`, then mark or delete
   both password-manager entries as retired. Confirm removal from the deployed OpenAPI or route list; a request
   against production would need its own approval.
7. **Record** O31 as decided (§19), and update Appendix A and the tracker.

**Containment options:**

| Option | Security | Operations | Rollback | Depends on | Approvals |
|---|---|---|---|---|---|
| A. Keep both keys active for now | Both keys stay usable from the internet with no rate limit. A leaked key can reset any unprotected organization (Bullet Bricks included until BE-15), attempt deletion (likely 500, F-20) and create organizations. Key use leaves no durable audit record | None | — | Nothing | None (status quo). C35 still requires resolution before W1b completes |
| B. Unset both keys and recreate the backend container | All five routes answer 503 when the header is sent (422 without it) at once; the exposure ends | A short API interruption while the container is recreated (Flutter ERP, Console, Workforce). Provisioning only through the Console. The backend log history since 2026-12-09 is lost unless exported first | Put the two values back from the password manager and recreate again | The owner's judgement that usage is established enough for C35; a maintenance moment | A production configuration change and a container recreation; the owner runs it as `mukesh`; verify with the key-status check (expect "unset or empty") |
| C. Retire the five routes in code | Removes the routes and the dormant keys for good; the smallest attack surface | No current consumer. Scripted provisioning, caller-chosen owner passwords, and cross-organization reset and deletion by key are lost (deletion has no other path) | Revert the commit and redeploy, then restore the variables | The O31 decision; the §21 exception; tracker rule 12; §B.1 step 12; a separately approved backend release (not governed by O24) | O31 decision, code approval, commit, release |
| D. Replace a genuinely needed capability with a Platform Staff workflow | Individual identity, a specific permission and a durable audit record | Development effort: routes, a permission model (Platform Staff has no per-capability permission today apart from the planned `MANAGE_ORGANIZATION_WEB_ACCESS`, C21) and Console screens. Deletion needs F-20 fixed first | Revert, or disable the permission | A concrete need. None is identified: provisioning is already in the Console; reset is covered by the self-service reset and §13.4.3; deletion has no current need | An architecture and ADR change, implementation, release |

**Decision (C37):** option C for all five routes. Option B is not authorized. The original recommendation was option C,
optionally preceded by option B for immediate containment.
Option D only when a concrete need appears; the most likely is organization deletion, after F-20, as a Platform Staff
permission.

### 6.5 Deactivated user or organization

- [I] A deactivated user or organization receives **403** with `"User account is deactivated"` or
  `"Organization is deactivated"` (`dependencies/auth.py`).
- [Doc] Client handling is status.md open decision 1 (recommendation: keep 403 and handle it explicitly).
- [P] The web app treats these two 403s as ending the session and shows an "inactive account or organization" screen.

## 7. API contract and generated types

### 7.1 Contract

- [Doc] OpenAPI is the contract. Types are generated with `openapi-typescript` and committed; builds need no live
  backend (API Arch §21, §23, §49).
- [I] 19 of 175 routes had no `response_model` at `fd896cb`. API Arch §24 lists 7. **Correction (2026-12-10, §22):**
  only **11** of them lacked a documented response: `GET /dashboard`, `GET /dashboard/cash-flow`,
  `GET /account-groups`, five `/ledger-accounts` list variants, `GET /outstanding`, `GET /pending-orders` and
  `GET /stock/current`. The other **8** (the `DELETE` routes for sales, purchases, receipts, payments, journals,
  contras and production, and `PATCH /users/{id}/password`) answer `204 No Content`, which OpenAPI already documented
  correctly as having no body.
- [I, local, not committed] The 11 are now documented with FastAPI `responses=` rather than `response_model=`, so
  their bodies are unchanged (§22.2).

### 7.2 Pipeline [P]

1. BE-2: a backend script exports `openapi.json` from the FastAPI app object, without a running server or the public
   production endpoint.
2. The snapshot is committed at `apps/erp/openapi/openapi.json`. [I, local, not yet committed] The backend keeps its
   own snapshot, `FactoryFlow360/backend/openapi/openapi.json`, as the contract source and the reference for
   breaking-change checks; `apps/erp` copies it (§22.1).
3. `openapi-typescript` generates `apps/erp/src/api/generated/`.
4. CI type-checks against it; a breaking contract change fails the build.

### 7.3 Transport and conventions

- [P] The transport starts as a copy of `apps/admin/src/api/client.ts` [I]: timeouts, one global 401 handler, 422
  field mapping.
- [P] The web app calls **customer paths only**. A test fails the build if `/platform-admin` or
  `/organization-provisioning` appears in `apps/erp/src`.
- [Doc] API Arch §26–32: `{"detail": "..."}` or `{"detail": {code, message, …}}`; `page`/`size` pagination with the
  standard envelope [I: 16 list endpoints]; business dates as `YYYY-MM-DD`; money and quantities as JSON numbers.
- **Correction [I] (2026-12-10): money is not consistently a JSON number in the existing API.** Fields typed as
  Pydantic `Decimal` are rendered as JSON **strings** with a numeric pattern (for example `"2.00"`); fields built
  with `float()` are JSON numbers. In the OpenAPI snapshot, 15 documented responses contain string-rendered amounts:
  `GET /outstanding`, `/ledger`, `/ledger/latest`, `/reports/trial-balance`, `/reports/profit-loss`,
  `/reports/balance-sheet`, `/reports/day-book`, `/reports/cash-flow`, `/stock/register`, `/stock/summary`,
  `/stock/valued-register`, `/stock/valued-summary`, `/stock/product-monthly-summary`, `/worker-balances` and
  `/api/v1/workforce/me/ledger`. Others, such as `GET /dashboard`, use numbers. [P] The Web ERP follows the generated
  type of each field (it never assumes numbers), and parses and formats string amounts without floating-point
  arithmetic. Changing the backend's rendering would change Flutter's input and is not proposed.

### 7.4 `packages/api-client` versus ADR-0001 [P]

- **Where `packages/api-client` appears:** *Product & Application Architecture v1* §15 (repository tree) and §22 (API
  client "Required"); *API & Application Integration Architecture v1* §22 ("the Web workspace will contain
  `packages/api-client`"), §39, §44; *Implementation & Transition Plan v1* §9 (tree) and Phase 4 ("using
  `packages/api-client`").
- **What constrains it:** ADR-0001 (extract `packages/*` only after real duplication between two shipped apps);
  ADR-0006 (no root workspace; reintroducing one needs a new ADR and a verified Linux website build); *Product Arch*
  §23–25 and §38 (extract after duplication; shared UI deferred, LOCKED). API Arch §49 (LOCKED) fixes the
  **mechanism** — generated types plus a thin handwritten transport — not a folder.
- **Resolution:** the locked requirement is the mechanism. `packages/api-client` is the target location once a second
  consumer exists. In v1 only `apps/erp` consumes generated types (the Console stays on ADR-0005), so they live in
  `apps/erp`. Extraction happens when the Console adopts generated types, under a new ADR (because of ADR-0006). Phase
  4's "`packages/api-client`" is read as "the generated API client". No locked document is edited.

## 8. Backend readiness work

**Principle:** [Doc] no business rule exists only in web code. [P] Any rule enforced only by the Flutter UI moves to the
backend before the Web ERP exposes the same action. All items are additive except BE-14, which deliberately removes
WORKER's unneeded access (C20), the token cut-off in BE-9 and the reset protection in BE-15.

| ID | Requirement | Evidence | Needed for |
|---|---|---|---|
| BE-1 | Document the response schemas of the **11** JSON routes in §7.1 (the other 8 of the original 19 already documented `204 No Content`) | [I] route inventory; §22.2 | Wave A. **Implemented and tested locally; not committed** |
| BE-2 | OpenAPI snapshot export script and breaking-change comparison | §22.1 | Wave A; AC-FLT-2. **Implemented and tested locally; not committed** |
| BE-3 | **Business date in India (IST), not the server clock** | [I] `date.today()` in 10 service locations; no `TZ` in `docker-compose.yml` or the backend Dockerfile. [Doc] API Arch §31; Transition Plan §21 (P0). Production container timezone assumed UTC [A] | Wave B; gate W2 |
| BE-4 | **No future dates for non-owner-tier roles** | See below | Wave B; gate W2 |
| BE-5 | **Voucher numbers must not collide** | See below | Wave B; gate W2 |
| BE-6 | Actor columns and durable change history (§9) | [I] voucher headers have `created_at`/`updated_at` only | Wave B; gate W2 |
| BE-7 | Concurrent edits: last write wins | See below | Documented limit in v1 |
| BE-8 | Double submission | See below | Wave B (client side) |
| BE-9 | **Token audiences, route classes, Web ERP sign-in, per-request checks, origin binding, cut-off for tokens without `aud`** (§6.4.3) | [I] §6.4.1 | **Gate W1b** (AC-AUTH) |
| BE-10 | **Allow-list, `MANAGE_ORGANIZATION_WEB_ACCESS`, append-only histories, durable sign-in events, privilege changes** (§13.1) | [Confirmed] C13, C21 | **Gate W1b** (AC-AUTH) |
| BE-11 | **Reset covers every business table**, plus a coverage guard test (§13.4) | §12.3 F-11 | Before the first demo reset (AC-RST) |
| BE-12 | **Cross-organization tests for every route the Web ERP may call** (AC-ISO) | §12.3 F-12 | Wave A routes before W1b; all v1 routes before W2. **Wave A with customer tokens implemented and tested locally; not committed** (§22.4) |
| BE-13 | **Destructive scripts refuse to run outside local and test environments** (§13.4) | §12.3 F-15 | Before W1b. **Implemented and tested locally; not committed** (§22.5) |
| BE-14 | **WORKER mobile remediation**: observe, then enforce (§6.4.4) | §12.3 F-21 | **Gate W1b** (AC-WRK) |
| BE-15 | **Reset safeguards**: explicit target identification, reset and deletion protection for Bullet Bricks, durable reset record (§13.4) | §12.3 F-22, F-23 | **Gate W1b** (AC-RST-7 to 12), after the replacement procedure (§13.4.3) is approved |
| BE-16 | **Platform Staff token audience** `nityagati-platform-staff` (§6.4.3); API-key routes per O31 | §12.3 F-24 | **Gate W1b** (AC-AUTH-11, 12) |
| BE-17 | **Privilege scripts extended** for every new table, with negative tests (§13.9) | [Confirmed] C28 | Same release as BE-10 and BE-15 (AC-DB) |

Implementation order, dependencies and acceptance: tracker §B.1. Each step needs separate authorization (C32).
Progress: §22 records what has been implemented, with its evidence.

**BE-4.**
- [I] `PermissionService.is_transaction_editable`: owner-tier (OWNER, ADMIN) is never blocked; other roles are
  blocked on or before the later of the last closed day and yesterday. There is **no upper bound**.
- [I] Flutter lets only owner-tier change the date (`_canEditDate` reads `isOwnerTier`); owner-tier date pickers allow
  dates up to 2030 (`shared/widgets/transaction_date_selector.dart`).
- [P] Reject `business_date` later than the business date today for non-owner-tier roles on create and update of every
  dated voucher. Owner-tier is unchanged. Back-dating keeps its approval path. **BE-3 first:** with a UTC clock, the
  genuine "today" sent by Flutter between 00:00 and 05:30 IST would be rejected. Scope: [Open] O5.

**BE-5.**
- [I] The 8 voucher repositories (sales, purchase, receipt, payment, journal, contra, order, production) compute
  `max(seq) + 1` **filtered by organization**, each with a unique constraint `uq_*_org_seq`. No voucher service
  handles `IntegrityError`.
- Numbering is per organization, so Nityagati Demo vouchers never consume or collide with Bullet Bricks numbers [I].
  Two simultaneous saves **in the same organization** would likely fail one save with a server error [A].
- [P] Serialize numbering per organization and voucher type, or retry. The codebase already uses
  `pg_advisory_xact_lock` (`organization_service.py:237`, `organization_provisioning_service.py:97`).

**BE-7.** [I] No version column; edits replace line items (for example `SalesRepository.delete_items_by_sale_id`).
[P] Accepted and documented for v1; the web app reloads a voucher before editing. Optimistic concurrency later.

**BE-8.** [I] No idempotency protection. [P] The web app disables submit until the response arrives and never retries
a `POST` automatically. Backend idempotency later.

**Already holds [I]:** totals calculated on the server (`sales_service.py`); postings through `LedgerPostingService`,
which also refuses any ledger account belonging to a different organization (§12.2, F-04); stock only from
`StockTransaction`.

## 9. Audit history

- **[I] Today:** `core/audit.py` (`log_audit_event`) writes to the application log only. Actor columns exist on 3 of 46
  models (`stock_transaction`, `ledger_visibility_restriction`, `stock_visibility_restriction`).
  `platform_audit_events` is durable for Platform Staff actions only, and is written in a separate transaction after
  the business commit; a failed write is logged and not retried (`services/platform_audit_event_service.py`).
  Organization resets write only to the application log (§13.4). [Doc] status.md finding 6 and open decision 3 are
  open.
- **[P] Required before gate W2 (C11 "audit history"):**
  1. `created_by_user_id` and `updated_by_user_id` on the headers of sales, purchases, receipts, payments, journals,
     contras, orders, production and salary vouchers. Set by the backend from the signed-in user, never from the
     client. Existing rows stay empty rather than being back-filled with guesses.
  2. A durable record of voucher edits and deletes: who, when, which voucher, which action. A deleted voucher's record
     survives the deletion. Every record carries `organization_id`, so Nityagati Demo history and Bullet Bricks
     history stay separable.
  3. Both applications benefit, because the backend sets the values.
- **[Open] O6:** whether the record also stores the token audience (web or mobile). The `aud` claim makes this possible.
- **[P] Required before W1b (C21, C23, C24):** durable, append-only records of Web ERP access changes, Platform Staff
  permission changes, Web ERP sign-in attempts, reset-protection changes and reset attempts (§13.1, §13.4).
- **[P] Not required for v1:** durable audit of master, permission-setting and organization-profile changes.

## 10. Printing and exports

- **[I]** Flutter builds PDFs on the device (`frontend/lib/shared/documents/builders/`): sales invoice, sales order,
  purchase voucher, receipt voucher, payment voucher and ledger statement, and shares them with `share_plus`. The
  backend has no document or export endpoints.
- **[P] Printing in v1:** an HTML print view per document type, built from the same API response as the detail page,
  printed or saved as PDF from the browser.
  - The view formats figures but never calculates them. A figure the API doesn't return is added to the API.
  - **Content** matches the Flutter documents; **layout** is the Web ERP's own (C3).
  - No images in v1: the logo is a placeholder (API Arch §33), and the CSP (`default-src 'none'`) would block them.
  - Documents printed from Nityagati Demo carry a "Demo" marker.
- **Alternative:** backend PDF generation — revisit when sharing by WhatsApp or email becomes a requirement.
- **[P] Exports in v1:** CSV generated in the browser from the loaded report or list data. Paginated lists export the
  loaded data only, and say so. `.xlsx` and backend exports are deferred. [I] The backend has no export endpoints, so
  no export can cross organizations.

## 11. Security and error handling

### 11.1 Security

- **[Confirmed] C15:** CORS decides only whether a browser lets a page from one origin read responses from another.
  It does not authenticate anyone, cannot tell organizations or roles apart, and does not apply to non-browser clients.
  Adding `https://app.nityagati.com` to production CORS is required for the browser app to work, but it is browser
  configuration, not access control. The Web ERP security boundary is the backend gate (§6.4.3, §13.1).
- [I] Customer and Platform Staff tokens use different secrets; staff tokens need `scope=platform_staff`.
- [P] Copy the Console's `apps/admin/public/_headers`: `default-src 'none'`, `script-src 'self'`,
  `connect-src https://api.nityagati.com`, `frame-ancestors 'none'`, `form-action 'none'`, plus the other headers.
  Turn off Cloudflare features that inject scripts for `app.nityagati.com`, as for `admin.` [Doc deployment.md].
- [Doc] ADR-0004: no secrets in the browser; only `VITE_API_BASE_URL`, which is public.
- [I] CSRF does not apply: bearer tokens, `allow_credentials=False`.
- [Doc] Login rate limit per client IP at nginx (G2): customer 30/minute, burst 30. [P] The Web ERP sign-in route
  needs the same nginx limit before W1b (a VPS change needing approval). Per-account limiting (M2) deferred; monitor
  429s.
- [P] 429 CORS (finding 35): extend nginx's login-429 CORS to the web origin in the same change that adds the origin
  to CORS. Finding 35 closes only when the message has been seen in a browser on both apps.
- [P] Public `/docs`, `/redoc`, `/openapi.json` (finding 29): turn off in production once BE-2 provides the snapshot.
- [Doc] Backlog: M1 and M3 (`docs/audits/AUTH_AUDIT.md`).
- [Open] O7: whether the publicly reachable `app.nityagati.com` needs extra protection during development, for example
  Cloudflare Access (deferred under D10 until payment-card access is available).

### 11.2 Error handling [P]

| Response | Web behaviour |
|---|---|
| 401 | Global sign-out to the login page; a form error on the sign-in request |
| 403 `User account is deactivated` / `Organization is deactivated` | End the session; inactive-account screen |
| 403 `WEB_ERP_ROLE_NOT_ALLOWED` or `WEB_ERP_ORGANIZATION_NOT_ENABLED` | End the session; a clear "the Web ERP is not available for this account" screen |
| 403 `TOKEN_TYPE_NOT_PERMITTED` | "Not available on the web"; stay on the page (indicates a web bug) |
| 403, other | "You don't have permission"; stay on the page |
| 404 | "Not found or no longer available" |
| 409 `code: BUSINESS_DAY_CLOSED` | Explain the closed day; offer an approval request |
| 409 or 400 with text `detail` | Show the message |
| 422 | Map errors to form fields |
| 429 | "Too many attempts, please wait a minute" |
| 503 from the access gate | "The Web ERP is temporarily unavailable"; sign-out not forced |
| 5xx, network failure, timeout | Generic message with retry; never retry a create automatically |

## 12. Deployment and the shared production environment

### 12.1 Hosting and deployment

- **[P]** Cloudflare Pages; project name proposed `nityagati-erp`; root directory `apps/erp`; build
  `npm ci && npm run build`; output `dist`; preview deployments off (as Console D3); custom domain
  `app.nityagati.com`; `VITE_API_BASE_URL=https://api.nityagati.com` (C12: the only backend).
- **[Open] O24: deployment trigger and production promotion.** Not decided (C7 withdrawn). Options, with C8 in mind:
  1. Automatic deployment of every `develop` push to `app.nityagati.com` (the earlier wording; not approved).
  2. Automatic deployment of `develop` to a **non-customer preview address** (for example the Pages project's own
     `*.pages.dev` address, or a separate review hostname), with `app.nityagati.com` updated only from a reviewed,
     tagged release approved by the owner.
  3. Manual, owner-approved deployments only.

  Whichever is chosen, deployment never changes which organizations may use the Web ERP (C13), and gate W1a waits for
  the decision.
- **[Open] O8: build watch path** (`apps/erp/*` recommended, verified on the first deployment not to trigger
  `nityagati-web` or `nityagati-admin`).
- Creating the Pages project and the custom domain are separate, approved steps.

### 12.2 Isolation assessment: what holds [I]

Findings from reading FactoryFlow360 `backend/app/` at `fd896cb`, using static scans of every repository function, every
route signature and every service-to-repository call, plus introspection of the application's routes (method in
§12.5). **No test was run.**

| ID | Area | Finding | Status |
|---|---|---|---|
| F-01 | Authentication of routes | Every route requires authentication except `POST /auth/login`, `POST /platform-admin/auth/login`, the legacy `POST /organizations` and the two health checks. `POST /organizations` refuses with 409 once any organization exists (`organization_service.py`, advisory lock), so it cannot create or touch organizations in production | Verified by code reading and route introspection |
| F-02 | Organization from the token | No customer route takes `organization_id` from the path, query or body; routes pass `current_user.organization_id`. Only `/platform-admin/*` routes (staff token or API key) accept an organization in the path. `organization_id` is re-derived from the live membership on every request, and a claimed `membership_id` must belong to the token's user (`dependencies/auth.py`). The unused `LedgerReportRequest` schema has an `organization_id` field but is not referenced by any route | Verified by code reading |
| F-03 | Repository queries | Every repository function that queries a tenant table filters by `organization_id`, except: child rows fetched by parent ID (sales/purchase/order/production items, journal lines, party roles, salary voucher details, ledger entries by voucher); `account_groups` (global by design, list only); identity lookups (users by mobile or ID, memberships, organizations by name or mobile); and platform staff. In the service code sampled, parent IDs come from organization-scoped lookups first | Verified for the scanned pattern; callers sampled, not all traced |
| F-04 | Cross-organization references in writes | Voucher services resolve client-supplied `party_id`, `product_id`, `ledger_account_id`, `order_id` and unit IDs with organization-scoped lookups (sales, purchases, receipts, payments, journals, contras, orders, production, salary vouchers). `LedgerPostingService.post_entries` additionally refuses any ledger account whose `organization_id` differs from the entry's | Verified by code reading |
| F-05 | Numbering | Every voucher sequence is computed per organization (`next_seq` filters by `organization_id`) with per-organization unique constraints | Verified by code reading |
| F-06 | Raw SQL | The four files using `text()`/`execute()` (stock transaction and valuation repositories, organization and provisioning services) bind `organization_id` as a parameter or use advisory locks | Verified by code reading |
| F-07 | Background work and caches | No scheduler, background task, thread, cache or module-level mutable state in `backend/app`. The only scheduled job is the VPS database backup [Doc `docs/ops/backup.md`], which copies the whole database | Verified by code search |
| F-08 | Platform-wide views | The Console lists organizations and each organization's users; it shows no cross-organization business totals. `platform_audit_events` records Platform Staff actions only. Customer reports are per organization | Verified by code reading |

### 12.3 Gaps and risks of sharing production with Nityagati Demo

| ID | Gap or risk | Evidence | Severity | Minimum corrective work (within C12) | Status |
|---|---|---|---|---|---|
| F-09 | `users.mobile` is unique across **all** organizations. Creating a user in Nityagati Demo with a number already registered anywhere returns "A user with this mobile number already exists", revealing that the number has an account somewhere, and a demo user holds its number platform-wide | [I] `models/user.py`, `UserService._ensure_mobile_available` | Medium (information disclosure; number squatting) | C22: dedicated test identities with controlled numbers (§13.2) | Rule confirmed (C22) |
| F-10 | **No backend control decides who may use the Web ERP.** Any valid customer token, including a WORKER's, is accepted on every customer route its guard allows, whichever client sends it; tokens carry no audience | [I] 74 sign-in-only routes; `core/security.py:48` | **High: blocker for W1b** | BE-9, BE-10 (§6.4.3, §13.1) | Open |
| F-11 | **Organization data reset misses six tables**: party, ledger and product opening-balance / opening-stock adjustments and their requests (§13.4). (a) With any adjustment or request on a party, product or non-system ledger account, the reset would fail on a foreign key and roll back [A, untested]; (b) adjustments on system ledgers such as Cash survive a reset that zeroes those ledgers' opening balances [I, code reading]; (c) Organization Deletion would also fail, because these rows reference users [A]. The purge repository has not changed since it was created (`25d514f`, 2026-08-16); the adjustment tables were added later (`c5d1b13` 2026-08-17 to `cae98fb` 2026-09-10) | [I] `repositories/organization_purge_repository.py`, migrations 0007–0011, 0015–0017 | Medium; **cannot affect other organizations** (every step filters by the organization, and the reset is atomic) | BE-11 | Open |
| F-12 | **Test coverage of isolation is uneven.** A keyword search found cross-organization test material in most suites. No dedicated suite was found for production vouchers, salary vouchers, units, day close or dashboard isolation. `tests/test_database_isolation.py` tests test-database separation, **not** tenant isolation. Tests were not run for this ADR | [I] `backend/tests/` | Medium | BE-12 (AC-ISO) | Wave A covered locally (§22.4), no defect found; Waves B–D and Web ERP tokens open |
| F-13 | **Corrected in the third revision.** CORS is a browser-origin rule, not authorization (C15). The gap is F-10 | [I] `main.py:80–87`, `core/config.py:99–114` | Folded into F-10 | BE-9, BE-10 before the CORS change (§14.4) | Via F-10 |
| F-14 | **Demo and production data are distinguished only by `organization_id`.** There is no demo flag. The organization name can be changed by its owner (`PUT /organization`) | [I] `models/organization.py` | Medium | Identify organizations by `organization_id` in every procedure; reset protection by ID (§13.4) | Open; rule [P] |
| F-15 | **Destructive scripts.** `backend/scripts/reset_database.sh` drops the whole database; `seed_database.py` creates a known development owner account and organization. There is no environment setting in `core/config.py` that a script could check | [I] `backend/scripts/` | High if misused | BE-13 | Guard implemented locally (§22.5); legacy SQL files not guardable; not committed |
| F-16 | **Shared load.** Demo use runs on the production backend and database, on a 1-vCPU host with no container limits | [I] VPS read | Low to medium | No load testing on production; resource limits for the restore drill (§13.8) | Rule [P] |
| F-17 | **Backups contain demo data.** A restore brings back Nityagati Demo with everything else | [Doc] `docs/ops/backup.md` | Low | Accepted consequence of C12 | Accepted under C12 |
| F-18 | **Logs are shared.** Application audit logs mix all organizations; entries carry `organization_id` | [I] `core/audit.py` | Low | Filter by `organization_id` when investigating | Accepted under C12 |
| F-19 | **Demo owner holds full owner rights in production**, within that organization, including the self-service reset | [I] | Medium | Private credentials; reset safeguards (BE-15) | Rule [P] |
| F-20 | **Organization Deletion is likely blocked by `platform_audit_events`** (foreign key without `ON DELETE`; rows not deleted by the plan; `DELETE` revoked from `factoryflow_app`). The new history tables would block it the same way. Also noted as an existing defect (HTTP 500) during the privilege-separation work [A here: not re-tested] | [I] `models/platform_audit_event.py`, `services/organization_deletion_service.py` | Low (no deletion planned) | Decide before any organization deletion | Open (informational) |
| F-21 | **WORKER mobile tokens are over-permitted.** WORKER can call 124 ERP routes the Workforce app never uses, including voucher create, edit and delete | [I] Appendix A | Medium; a security issue in its own right (C20) | BE-14 (§6.4.4) | Open; plan [P] |
| F-22 | **Bullet Bricks has no reset protection.** Its OWNER can reset all its business data from the Flutter ERP; the Platform API-key route can reset any organization by ID | [I] §13.4 | **High** (irreversible except by a whole-database restore) | BE-15 (C24) | Open |
| F-23 | **Resets leave no durable record and have no recovery path short of a whole-database restore** (§13.4) | [I] | High | BE-15 durable reset record; restore drill; replacement procedure (§13.4.3) | Open |
| F-24 | **Platform reset, deletion and provisioning accept shared static API keys**: no individual identity, no audience, any organization by ID. All five routes are publicly reachable through nginx's general `location /`, with no rate limit [I, VPS read] | [I] `dependencies/platform_admin.py`, `dependencies/organization_provisioning.py`; nginx site configuration; investigation §6.4.5 | High if a key is set and leaks | O31; reset and deletion protection (BE-15) | Open in production. Retirement decided (C37) and implemented locally (§22.7); closes when the change is released and the production keys are removed, each separately approved |

**Conclusion.** Code reading found no route or query through which a Nityagati Demo user could read or change Bullet
Bricks data (F-01 to F-08). This is not proven by tests (F-12). The blockers before the Web ERP may call the
production API are F-10 (no Web ERP access control), F-21 (WORKER over-permission, C20) and F-22 (no hard reset
safeguard, C24). All are closed within C12, without a separate backend or database.

### 12.4 What Bullet Bricks "untouched" means [P]

- No Web ERP token is issued for Bullet Bricks before W2: it has no allow-list row (C13).
- No demo procedure (seeding, reset, testing) targets the Bullet Bricks `organization_id`, and the backend refuses any
  reset of Bullet Bricks (C24).
- Backend releases made for this project are tested before they run in production (Transition Plan §25, AC-FLT).
- Bullet Bricks keeps using the Flutter ERP, so its data **changes every working day**. "Untouched" therefore means
  "not touched by Web ERP work". The primary evidence is access prevention, isolation tests and audit records (C23);
  fingerprints are supplementary (§13.7).

### 12.5 Method and limits

- Static scans: (1) repository functions that query without referencing `organization_id`; (2) route functions without
  an authentication dependency; (3) routes whose only dependency is `get_current_user`; (4) service calls to
  repositories that pass IDs without an organization; (5) request schemas and route parameters carrying
  `organization_id`; (6) unique constraints not scoped by organization; (7) raw SQL; (8) background work and caches.
- Route introspection: the FastAPI application object was imported locally (no server, no database connection) and
  each route's dependency tree was read, including the arguments of `require_role`, `require_master_access` and
  `require_report_access` (Appendix A).
- Table coverage: every table in the SQLAlchemy metadata with an `organization_id` column was compared with the reset
  and deletion plans (§13.4).
- VPS: read-only inspection as `claudeops` (checkout commit, Compose structure, host capacity, file permissions). The
  production environment file, the backup directory, the operations directory and Docker are not readable by that
  account and were not accessed.
- Not covered: runtime behaviour of the Flutter ERP and Workforce apps; production database contents and privileges
  (documented only); performance; log retention.

## 13. Shared-production operating model

### 13.1 Web ERP allow-list, Platform Staff permission and audit records (C13, C21; O21 accepted at W0 as target design)

**Tables** (additive Alembic migrations; UUID primary keys from `gen_random_uuid()`; timestamps follow the
`platform_audit_events` convention; every table has `id` as its primary key).

| Table | Purpose | Key columns |
|---|---|---|
| `web_erp_organization_access` | Current Web ERP access, at most one row per organization | `organization_id` (unique, FK), `status` (`ENABLED` or `REVOKED`, CHECK), `reason` (not null), `changed_by_email`, `changed_at`, `created_at` |
| `web_erp_organization_access_events` | Append-only history of access changes | `organization_id` (FK), `action` (`ENABLED`/`REVOKED`), `previous_status` (null on first change), `reason`, `actor_email`, `created_at` |
| `platform_staff_permissions` | Current permission grants to Platform Staff accounts | `platform_staff_id` (FK), `permission` (`MANAGE_ORGANIZATION_WEB_ACCESS`, CHECK; list extensible), `status` (`GRANTED`/`REVOKED`), `reason`, `changed_by`, `changed_at`; unique (`platform_staff_id`, `permission`) |
| `platform_staff_permission_events` | Append-only history of grants and revocations | `platform_staff_id`, `staff_email` (copied, so history survives the account), `permission`, `action`, `reason`, `actor`, `created_at` |
| `web_erp_sign_in_events` | Append-only record of Web ERP sign-in attempts that passed the password check | `organization_id`, `user_id`, `outcome` (`TOKEN_ISSUED`, `ROLE_NOT_ALLOWED`, `ORGANIZATION_NOT_ENABLED`, `MEMBERSHIP_INVALID`), `created_at`. No IP address, user agent or password-related data [P] |

**Default deny.** All tables are created empty. No access row means no Web ERP access; no permission row means no
permission. Enabling Nityagati Demo and granting the permission are separate, recorded changes after deployment and
approval (§14.4), never migration seeds.

**Managing access (C21).**

- `GET /platform-admin/organizations/{organization_id}/web-erp-access`: current state and history; any active Platform
  Staff account.
- `PUT /platform-admin/organizations/{organization_id}/web-erp-access` with `{status, reason,
  confirm_organization_name}`: requires an active Platform Staff account **holding `MANAGE_ORGANIZATION_WEB_ACCESS`**
  (`GRANTED`), otherwise 403. The organization's current name must match; a change to the current state returns 409.
- The service locks the access row, updates or inserts it and inserts one history row **in the same transaction**.
  After the commit, the change is also written to `platform_audit_events` (`WEB_ERP_ACCESS_ENABLED` or
  `WEB_ERP_ACCESS_REVOKED`) for the Console's audit viewer.
- No customer route reads or writes these tables except the gate's reads and the sign-in event insert (a test asserts
  this).
- User interface: [Open] O28 (API at W1b; Console section before W2 recommended).

**Granting `MANAGE_ORGANIZATION_WEB_ACCESS` (C30; O29 mechanism decided).** The application role cannot grant it. A
reviewed script (in the pattern of `backend/scripts/create_platform_staff.py`) connects as `factoryflow_migrator` and
runs as `factoryflow_owner` through `SET LOCAL ROLE`, as Alembic does, and writes the grant and its history row in one
transaction. **Only the owner, as `mukesh`, runs it** (§13.10).

**Privileges for `factoryflow_app`** (changes to `backend/scripts/apply_db_privileges.sql` and
`verify_db_privileges.sql`, which strengthen and do not weaken them; the current default privileges would otherwise
grant full DML on new tables):

| Table | `factoryflow_app` | Changed by |
|---|---|---|
| `web_erp_organization_access` | `SELECT, INSERT, UPDATE` (no `DELETE`) | The application, after the permission check |
| `web_erp_organization_access_events` | `SELECT, INSERT` | The application |
| `web_erp_sign_in_events` | `SELECT, INSERT` | The application |
| `platform_staff_permissions`, `platform_staff_permission_events` | `SELECT` | Owner-run script only |
| `organization_reset_protection`, `organization_reset_protection_events` (§13.4) | `SELECT` | Owner-run script only |
| `organization_reset_events` (§13.4) | `SELECT, INSERT` | The application |

History rows therefore cannot be changed or deleted with the application's credentials. The owner role and the
retained `factoryflow` superuser can still change them; they are not ordinary application credentials and are used
only for migrations, backups and approved procedures by the owner. The full role model and how this is demonstrated
are in §13.9.

**Recommended hardening [P]:** a database trigger on `web_erp_organization_access` that writes a history row for every
insert or update, so that even a direct `UPDATE` with application credentials leaves history. It would be the first
trigger in this codebase [I: none exists], so it needs its own review.

**Revocation.** Setting `REVOKED` refuses the organization's next Web ERP request (403
`WEB_ERP_ORGANIZATION_NOT_ENABLED`). Existing Web ERP tokens stop working at once. Mobile access and business data are
unaffected. Re-enabling is a new change with a new reason; history keeps both. Revoking a staff member's permission
takes effect on that member's next request.

**Fail-closed behaviour.**

| Condition | Result |
|---|---|
| No access row, or status not `ENABLED` | Refused (403) |
| Staff account without a `GRANTED` permission row | Change refused (403) |
| Error while reading any of these tables (including a table missing because code is deployed before its migration) | Refused (503); logged |
| Organization or user inactive | Existing 403s, checked first |
| Allow-list unreachable during sign-in | No token issued |

**Reset and deletion.** Organization reset never touches these tables (retained list, §13.4). Organization deletion
would be blocked by them, as by `platform_audit_events` (F-20); decided with F-20, before any deletion.

**Alternatives considered.**

| Option | Outcome |
|---|---|
| Environment-variable list on the VPS | Rejected by C13 (database-backed) |
| A column on `organizations` | Not recommended: the customer-editable organization row and the platform control would share a row |
| A product entitlement `ERP_WEB` | Not recommended: *Product & Application Architecture v1* §38 locks "Business ERP is one product with Mobile + Web applications" |
| Any active Platform Staff account may change access | Rejected by C21 |

### 13.2 Demo test identities (C22; accepted at W0; creation separately approved)

| Account | Role | Permission template [I] | What it can do in Nityagati Demo with the default templates [I] | Intended use | Web ERP |
|---|---|---|---|---|---|
| Demo Owner | OWNER | OWNER (bypasses all permission checks) | Everything, including OWNER-only routes: organization profile, direct opening-balance and opening-stock adjustments and request decisions, payroll settings, self-service reset. Can change transaction dates | Owner review of every wave; approvals; the **only** account that performs demo resets | Allowed |
| Demo Admin | ADMIN | OWNER | Owner-tier for permissions and dates; users and permission settings; approval decisions; reopening a closed day. Not the OWNER-only routes | Checks the boundary between owner-tier and OWNER-only | Allowed |
| Demo Manager | MANAGER | MANAGER | Masters view only; operational reports yes, financial reports no; vouchers (subject to the day lock); day close; users list (view); opening-balance requests | Typical office flows; closed day to approval request | Allowed |
| Demo Accountant | ACCOUNTANT | MANAGER | As Manager, but no day close, no users list. **Financial reports are denied by default**; granting them changes the MANAGER template, which also applies to Manager and Supervisor | Books and reports; demonstrates the shared-template limitation | Allowed |
| Demo Supervisor | SUPERVISOR | MANAGER | As Manager, but no day close, no users list and no opening-balance requests | Least-privileged web role | Allowed |
| Demo Worker | WORKER | — (Workforce only after BE-14) | Workforce app: own attendance, own ledger, attendance requests. Needs a worker profile and an active WORKFORCE entitlement for Nityagati Demo [A: not verified] | Negative tests (refused at Web ERP sign-in, and on ERP routes after BE-14); Workforce regression | **Refused** |

Rules (C22):

- **Dedicated test identities.** Each account is a test identity named as such (for example "Demo Manager"), used only
  for testing, never a real person's account.
- **Controlled authentication numbers.** Six numbers held by the project for testing, recorded privately with who
  controls them. Never a personal number of the owner or anyone else, and never a customer's number. Because
  `users.mobile` is unique across all organizations (F-09), each number is unusable for anything else while assigned.
  The source of the numbers is the remaining part of O20.
- **Existing accounts.** Which Nityagati Demo accounts already exist is unknown here [A]. Any existing account is
  reused only if it meets these rules; one using a personal number is replaced, not reused.
- **Credentials.** Strong passwords chosen by the owner (the backend only enforces 6 characters), kept outside this
  repository.
- **Creation path** (when approved): the five web roles through the Flutter ERP's user management as the Demo Owner;
  the worker through Worker Master. No script, no SQL, no Console provisioning.
- **No account is created** until the owner approves that step (tracker WEB-205).

### 13.3 Demo data rules [P]

- C17 applies: demo approval is not approval for uncontrolled production experimentation or for Bullet Bricks access.
- Synthetic data only: no real customer, supplier, worker or Bullet Bricks data, and no copies of it.
- No load or bulk-generation scripts against production (F-16). Demo data is entered through the applications.
- Never run `seed_database.py`, `seed_demo_data.py` or `reset_database.*` against production (F-15; BE-13).
- Permission-template changes inside Nityagati Demo are demo data changes and are recorded in the tracker.

### 13.4 Organization reset: investigation (O26) and safeguards (BE-11, BE-13, BE-15) [P]

**Not executed and not modified.** No reset has been run, and no reset code changed, for this ADR.

#### 13.4.1 Existing reset functionality [I]

**Entry points.**

| Route | Who | Checks before deleting | Exposed in |
|---|---|---|---|
| `POST /organization/reset-business-data` (preview: `GET /organization/reset-preview`) | The organization's OWNER (`require_owner`) | Organization from the token only; current password; exact current organization name. No organization ID in the request (`schemas/organization.py`, `OrganizationSelfResetRequest`) | Flutter ERP, Organization Settings, OWNER-only "danger zone" (`features/settings/organization_settings_page.dart`), with a warning banner, a typed name, the password and a final "Yes, Reset Now" dialog (`reset_organization_data_page.dart`) |
| `POST /platform-admin/organizations/{organization_id}/reset-business-data` (preview route alongside). **Retired by C37** in the code (§22.7); production serves it until a release | Anyone holding the shared `X-Platform-Admin-Key` (`dependencies/platform_admin.py`) | Organization ID in the path; exact current name; an `operator` text | No UI; API only. Returns 503 if `PLATFORM_ADMIN_API_KEY` is not configured. Whether it is configured in production is unknown [A]: the Compose file passes the variable through, and the environment file is not readable by `claudeops` |
| `DELETE /platform-admin/organizations/{organization_id}` (Organization Deletion). **Retired by C37** in the code (§22.7); production serves it until a release | Same API key | ID, name and further confirmation | No UI |

Both reset routes call the same `OrganizationDataResetService.reset`, which calls
`OrganizationPurgeRepository.purge_business_data`.

**Affected data.**

- **Deleted** (31 steps, in foreign-key order): sales, purchase, order and production items; journal lines; salary
  voucher details; stock and ledger visibility restrictions; attendance change requests; approval requests; day
  closes; ledger entries; stock valuations; stock transactions; sales, purchase, order, production and journal
  headers; receipts; payments; contras; salary vouchers; attendance; worker details; non-system ledger accounts;
  products (with their opening stock); product categories (two defaults re-created); non-system units; party roles;
  parties.
- **Kept:** the organization row; users and memberships; system ledger accounts (opening balances re-zeroed) and system
  units; permission templates; product entitlements; account groups; `platform_audit_events`.
- **Missed:** the six adjustment tables (F-11), listed below.
- **Side effect [I, code reading]:** worker details are deleted but WORKER users and memberships are kept, so after a
  reset every Workforce login gets 404 "No worker profile linked to this account" until worker profiles are re-created.

| Missed table | Migration | Foreign keys (none has `ON DELETE`) |
|---|---|---|
| `party_opening_balance_adjustments` | 0007, 0011 | organizations, parties, ledger_accounts, users, `party_opening_balance_adjustment_requests` |
| `ledger_opening_balance_adjustments` | 0008, 0011 | organizations, ledger_accounts, users, `ledger_opening_balance_adjustment_requests` |
| `party_opening_balance_adjustment_requests` | 0009 | organizations, parties, users (requested by, reviewed by) |
| `ledger_opening_balance_adjustment_requests` | 0010 | organizations, ledger_accounts, users (requested by, reviewed by) |
| `product_opening_stock_adjustments` | 0015, 0017 | organizations, products, users, `product_opening_stock_adjustment_requests` |
| `product_opening_stock_adjustment_requests` | 0016 | organizations, products, users (requested by, reviewed by) |

**Audit trail.** `log_audit_event` writes `ORGANIZATION_RESET_STARTED`, `ORGANIZATION_RESET_COMPLETED` (with the total
deleted) or `ORGANIZATION_RESET_FAILED` to the **application log only**, with an operator text (for the self-service
path, "ERP self-service reset by OWNER user_id=…"). Nothing is written to the database or to `platform_audit_events`.
Refused attempts (wrong password or name) are not logged as reset events. How long application logs are kept on the
VPS is unknown [A].

**Recovery safeguards.**

- In place: one transaction with rollback on any error; post-purge verification that every planned table is empty
  before commit; the confirmations above.
- **Not in place:** reset protection for any organization; a second approver; a waiting period; an automatic backup
  before the reset; soft deletion or undo; a durable record.
- **Recovery after a completed reset** is only a restore of a database backup (daily at 21:00 UTC, [Doc] backup.md).
  Restoring the whole database would also roll back every other organization to that time; no procedure exists to
  restore one organization alone; data entered after the backup is lost. Restore itself is untested since the role
  separation (C16).
- **Tests:** 13 self-service reset tests and 9 Platform Admin reset tests exist (`tests/organization_self_reset/`,
  `tests/platform_admin/test_reset.py`); none was run for this ADR. `test_reset.py` adjusts Cash's opening balance and
  then expects the reset to succeed, which fits F-11 (b), but asserts nothing about the adjustment row.

**Consequence for Bullet Bricks.** Its OWNER can today erase all of its business data from a phone, after the
password, the typed name and two confirmations, with no durable record and no recovery short of a whole-database
restore. Anyone holding the Platform Admin key, if configured, can do the same by ID. This is independent of the Web
ERP but on the same database (F-22, F-23).

#### 13.4.2 Safeguards (C24) [P]

1. **Hard safeguard against resetting Bullet Bricks (BE-15).** A table `organization_reset_protection` (one row per
   protected organization: `organization_id` unique, `status` `PROTECTED` or `UNPROTECTED`, `reason`, `changed_by`,
   `changed_at`) with an append-only `organization_reset_protection_events`.
   - Checked inside `OrganizationPurgeRepository.purge_business_data` **and** at the start of
     `OrganizationDataResetService.reset` and `OrganizationDeletionService.delete`, before anything is deleted: the
     lowest shared point, so both reset routes and deletion are covered, and any future caller too.
   - The protection blocks **both reset and deletion** (C29): `OrganizationDeletionService.delete` checks it before
     anything is deleted, and so does the purge repository it calls.
   - A temporary lift has an expiry: the table also holds `unprotected_until`. Protection applies again automatically
     when that time passes, even if nobody re-protects (fail-safe).
   - The application role has `SELECT` only on both tables; protection is set, lifted or restored only by the
     owner-run script (C30, §13.10). Neither the Bullet Bricks owner nor any Platform Staff account can remove it
     through the application.
   - **Order:** Bullet Bricks is protected only after the owner approves the replacement procedure (§13.4.3), and
     before W1b and before any demo reset.
   - **Scope (O26 open; model accepted in principle, C34):** every organization protected by default, resets allowed
     only for organizations explicitly marked resettable, such as Nityagati Demo. With that model the table records
     resettable organizations (permanently, or temporarily with an expiry) and absence means protected, which fails
     closed. **No production change to reset protection, and no removal of Bullet Bricks' reset functionality, until the
     replacement procedure (§13.4.3) is reviewed and separately approved.**
   - Consequence: the Bullet Bricks owner loses the self-service reset in the Flutter ERP; the app shows the refusal
     message. The replacement is §13.4.3. The owner should inform Bullet Bricks.
2. **Explicit target identification.** Every reset request names the organization by **ID and exact name**, and the
   backend refuses any mismatch before deleting:
   - Platform route: the ID in the path (as today) plus the name.
   - Self-service route: a new `confirm_organization_id` field, filled by the app from the reset preview the user just
     saw, plus the typed name; both must equal the token's organization. This needs a coordinated backend and Flutter
     release; until the Flutter release is deployed, the backend accepts requests without the ID only for
     organizations that are not protected.
3. **Durable reset record (BE-15).** An append-only `organization_reset_events` row for every reset attempt: route,
   organization, actor (user ID or operator text), outcome (`REFUSED_PROTECTED`, `REFUSED_CONFIRMATION`, `COMPLETED`,
   `FAILED`) and, when completed, the counts deleted per table. A failure is recorded in a separate transaction after
   the rollback.
4. **Coverage (BE-11).** Add the six tables to the business-data plan: the three adjustment tables first, then the
   three request tables, all before parties, products and ledger accounts, each filtered by `organization_id`. Preview
   and post-purge verification then include them.
5. **Coverage guard (BE-11).** A test enumerates every table with an `organization_id` column. Each must be in the
   business plan, the platform-records plan or an explicit retained list with a reason (`platform_audit_events`, the
   Web ERP access, permission, sign-in, reset-protection and reset-event tables). An unclassified table fails the suite.
6. **Environment safeguards (BE-13).** `reset_database.sh`, `seed_database.py` and `seed_demo_data.py` refuse to run
   unless `APP_ENVIRONMENT` is `local` or `test`; unset means refuse. Production sets `production` (a VPS change,
   approved separately). Backend test suites create their own databases [Doc FactoryFlow360 `CLAUDE.md`].
7. **Demo resets.** Performed only by the Demo Owner through the application, after the preview, naming Nityagati Demo
   by ID and name; never through the Platform Admin key, never by SQL. Each one needs the owner's approval until the
   owner says otherwise, and is followed by the checks of §13.7 and, if the demo has Workforce logins, §13.4.4.

#### 13.4.3 Replacement procedure for a protected organization (C29) [P]

The self-service reset is removed for Bullet Bricks only after the owner approves this procedure.

**A. Controlled reset (replaces the self-service reset when a reset is genuinely wanted).**

1. Written request from the Bullet Bricks owner: who, why, and confirmation that all business data will be deleted.
2. The project owner approves and records the approval (tracker; no business data).
3. Take a fresh production backup and verify it (`pg_restore --list`; off-VPS copy confirmed).
4. Record the reset preview counts privately.
5. The owner, as `mukesh`, runs the protection script to lift protection for Bullet Bricks with a reason and a short
   expiry (for example 30 minutes; §13.10).
6. The Bullet Bricks owner performs the reset in the Flutter ERP (current password, exact name, organization ID).
7. The owner restores protection with the script (or the expiry does it).
8. Check the durable reset record, the post-reset state, and the Workforce steps of §13.4.4.

**B. Recovery after an unintended reset or data loss.**

1. **Stop and freeze:** no new entries in the affected organization, no worker re-enrolment, until recovery is decided.
   New entries would collide with restored voucher numbers (`uq_*_org_seq`) and party records.
2. **Identify the last good backup** (daily at 21:00 UTC). Data entered after it is lost and must be re-entered from
   source documents.
3. **Option B1, whole-database restore:** restores every organization to that time, so other organizations (including
   Nityagati Demo) lose their later changes. Only with the owner's decision, after a pre-restore backup.
4. **Option B2, single-organization recovery [P, to be built and rehearsed]:** restore the backup into the isolated
   drill environment (§13.8); export the affected organization's rows from every organization-scoped table and their
   child tables (the reset plan's table list is the authoritative list); review; insert them into production in one
   transaction, run by the owner, in reverse deletion order. UUID keys do not collide; other organizations are
   untouched. Rehearsed with synthetic data before it is ever used.
5. Re-verify: isolation checks, ledger balance (debits equal credits), counts against the backup, Workforce logins.

**Status.** A is ready to use once BE-15 exists. B1 exists today (restore untested since role separation; C16). B2 does
not exist; building and rehearsing it is tracked separately (O26 asks whether protection may be applied before B2
exists; recommendation: yes, because protection removes the larger risk immediately).

#### 13.4.4 Workforce consequences and recovery of worker profiles [I unless marked]

- **What a reset does to Workforce:** it deletes worker details, worker parties, attendance, attendance change
  requests, salary vouchers and the ledger entries behind worker balances. It keeps WORKER users and memberships. After
  a reset, each Workforce login still signs in but gets 404 "No worker profile linked to this account" on every
  Workforce route.
- **Recovery after a deliberate reset:** in Worker Master, "Add Worker" with the worker's existing mobile number. The
  backend recognises the surviving WORKER login (`WorkerService._resolve_mobile_eligibility`, response code
  `ELIGIBLE_WORKER_FOUND`), and on confirmation re-enrols it (`_enroll_existing_worker`): a new party and worker profile
  are created and linked to the **existing** membership. The worker keeps the same mobile and password. Previous
  attendance, ledger and salary history are not restored; opening balances are re-entered.
- **Recovery after an unintended reset:** do **not** re-enrol workers. Recovery B (§13.4.3) restores the original worker
  profiles and parties with their original IDs, still linked to the unchanged memberships, so Workforce works again with
  its history. Re-enrolling first would create new parties that conflict with the restored ones.
- After BE-14, WORKER tokens reach only the Workforce routes, so none of this changes WORKER's ERP access.

### 13.5 Pre-API interface preview (W1a) [Open] O22

The owner wants to review the live interface early (C8), but the Web ERP cannot call the production API until W1b. Two
options for the period between W1a and W1b:

1. The deployed app shows the shell and sign-in only, with API calls unavailable.
2. A "preview mode" with **synthetic fixtures compiled into the build**, clearly marked, making no API calls. The
   fixtures are removed or disabled once W1b passes.

### 13.6 Owner feedback (C8) [P]

- The deployed app shows its build identifier (short commit SHA from the Pages build environment).
- Unfinished areas are labelled "In development".
- Feedback channel and review cadence: [Open] O9.

### 13.7 Bullet Bricks safeguards and evidence (C23; O23 accepted at W0 as target design)

**Primary safeguards (C23).**

| Safeguard | What it proves | Evidence retained |
|---|---|---|
| **Access prevention** | Bullet Bricks cannot obtain a Web ERP token (no allow-list row), cannot be reset (reset protection), and WORKER tokens cannot reach ERP routes | AC-AUTH, AC-WRK and AC-RST results; the allow-list and reset-protection state and histories |
| **Automated isolation tests** | No route lets one organization read or change another's data | AC-ISO results for the release running in production (commit, date, pass) |
| **Operational audit evidence** | What actually happened in production | `web_erp_organization_access_events` (no `ENABLED` for Bullet Bricks before W2); `web_erp_sign_in_events` (no `TOKEN_ISSUED` for Bullet Bricks); `organization_reset_events` (no reset of Bullet Bricks; refused attempts visible); `platform_staff_permission_events` (who could change access) |

The operational evidence is read with **counts and outcomes only** (for example "Bullet Bricks: 0 tokens issued since
B0"), through read-only queries approved by the owner, and recorded in the tracker without business data.

**Supplementary: fingerprints.** A read-only fingerprint script (to be written, reviewed and committed first, for
example `backend/scripts/organization_fingerprint.sql`):

- `SELECT` only; inputs are the organization ID and a random salt, kept in the owner's private notes.
- Per business table (including the six adjustment tables, `memberships`, `users` and `worker_details`): row count, a
  salted digest of the rows, and the number of rows created or updated since the previous check. No names, amounts,
  mobile numbers or IDs are output.
- Run by the owner on the VPS as `factoryflow_app` in a `REPEATABLE READ READ ONLY` transaction with
  `default_transaction_read_only=on`; a dedicated SELECT-only role is the alternative ([Open] O27). Outside Bullet
  Bricks working hours where possible.
- When: baseline B0 before W1b; around each demo reset; after each production backend release for this project; before
  W2. Bullet Bricks changes daily, so a difference is investigated against its normal Flutter use, not treated as
  proof either way.

**Evidence retention.** Raw outputs stay in the owner's private records. The tracker records the date and time (IST),
the script or query version, who ran it, the result (PASS or INVESTIGATE) and the SHA-256 of the private raw output.
Any INVESTIGATE result stops demo testing until the owner decides.

### 13.8 Restore drill plan (C16, C25, C31) [P]

**Goal.** Prove that a recent production backup, taken after the role separation, restores completely from the off-VPS
copy, **without any risk to the live production database or services**.

**Who.** The owner, as `mukesh`, because the drill needs Docker (production Docker needs `sudo` [Doc: privilege-separation
records]), the backups and the backup credentials, none of which `claudeops` can reach [I]. Claude prepares reviewed
files and commands and reads reported results; it does not run the drill.

**Coordination with existing tooling.** A restore toolkit was built and reviewed during the privilege-separation work
(`stage23_restore_v4.sh`, `stage23_cleanup_v7.sh`, kept outside the repositories). Its first production run on
2026-12-03 stopped at a Docker template incompatibility and left its container, volume and work directory for
inspection; later versions were prepared but not run. [I, 2026-12-10] No `/var/tmp/ff360-restore-rehearsal-*`
directory remains; whether its container or volume remains needs Docker and is unknown [A]. That toolkit uses
`docker run --network none` rather than a Compose project. [Open] O32: adapt it to the specification below
(recommended), or write a new Compose-based script reusing its checks.

**Read-only Backblaze key (C31).**

- A new B2 application key created by the owner in the Backblaze console for this drill only: restricted to the
  production backup bucket and the `postgres/` prefix, capabilities `listFiles` and `readFiles` only (no write, no
  delete), with the shortest practical validity.
- Used only for the download, through the AWS CLI already on the VPS (`/usr/local/bin/aws` [I]) against the bucket's
  S3-compatible endpoint, with the key passed as environment variables in the owner's shell for that one command. It is
  never written to disk, to the repository or to chat.
- Deleted in the Backblaze console at the end of the drill.
- The existing backup credentials (`/etc/factoryflow360-backup.env`, `root`, mode 600 [I]) are not used.

**Separate Compose project, internal network, no ports (C31).**

```yaml
# <WORK>/compose.yaml (mode 600). <WORK>, <RUN_ID> and <IMAGE_ID> are filled in by the owner.
name: ff360-restore-drill
services:
  db:
    image: <IMAGE_ID>                  # the exact image ID of the running production db container
    container_name: ff360-restore-drill-db
    labels:
      ff360.restore-drill: "<RUN_ID>"
    environment:
      POSTGRES_USER: factoryflow       # superuser of the drill server only; new password
      POSTGRES_DB: factoryflow360
      POSTGRES_PASSWORD_FILE: /run/secrets/pg_superuser_password
    secrets: [pg_superuser_password]
    volumes:
      - pgdata:/var/lib/postgresql/data
      - <WORK>/backup.dump:/restore/backup.dump:ro
    networks: [drill]
    restart: "no"
    cpus: 0.5
    mem_limit: 768m
    memswap_limit: 768m
    pids_limit: 256
    shm_size: 128m
    blkio_config:
      weight: 100                      # lowest I/O priority; effective only if the I/O controller supports it [A]
    security_opt: ["no-new-privileges:true"]
secrets:
  pg_superuser_password:
    file: <WORK>/pg_superuser_password
volumes:
  pgdata:
    name: ff360-restore-drill-pgdata-<RUN_ID>
    labels:
      ff360.restore-drill: "<RUN_ID>"
networks:
  drill:
    name: ff360-restore-drill-net-<RUN_ID>
    internal: true
```

- No `ports:` key: nothing is published. The `internal` network has no route out, and no production container joins
  it. No backend, migrator or Console service is defined.
- Every command uses `sudo docker compose -p ff360-restore-drill -f <WORK>/compose.yaml`. No drill command names the
  production project or runs from `/opt/factoryflow360`.

**Temporary directory, ownership and permissions.**

| Item | Value |
|---|---|
| `<WORK>` | `/var/tmp/ff360-restore-drill-<RUN_ID>.<random>`, created with `mktemp -d /var/tmp/ff360-restore-drill-<RUN_ID>.XXXXXX` by `mukesh`. `<RUN_ID>` is the UTC start time `YYYYMMDDTHHMMSSZ`. The random suffix prevents another local account (such as `claudeops`) from pre-creating the path |
| Ownership and mode | `mukesh:mukesh`, `700`; checked immediately after creation: absolute path, a real directory (not a link), owned by `mukesh`, mode 700, empty |
| Why `/var/tmp` | Same filesystem as Docker data (43 GB free [I]); outside `/opt/factoryflow360/backups`, so the backup script's retention never sees it; the precedent of the earlier toolkit. `/home/mukesh` (mode 750 [I]) is the alternative |
| `<WORK>/pg_superuser_password` | Mode 600; 32 random bytes from `openssl rand -base64 32` (`openssl` is on the VPS [I]); used only by the drill server |
| `<WORK>/backup.dump` | Downloaded archive; mode 400 after its checksum is recorded |
| `<WORK>/compose.yaml`, `<WORK>/report.txt` | Mode 600 |
| Anything else | Not allowed in `<WORK>`; cleanup refuses if other files exist |

The archive contains Bullet Bricks data: it never leaves the VPS, and no copy goes to a laptop. The drill roles
(`factoryflow_owner`, `factoryflow_app`, `factoryflow_migrator`, created before the restore as db_privileges.md §9
requires) get new random passwords that exist only in the drill server and are discarded with it.

**Resource limits and impact.**

- Host: 1 vCPU, about 3.2 GB of memory available, production containers without limits [I]. The drill container is
  limited to 0.5 CPU, 768 MiB of memory without swap, 256 processes and the lowest I/O weight. `pg_restore` runs single
  threaded (`--single-transaction`).
- Pre-flight thresholds (from the earlier toolkit): at least 2 GiB free on `/` and at least 1 GiB `MemAvailable`;
  otherwise do not start.
- The archives are small (the 2026-12-01 archive was 517,880 bytes [Doc: privilege-separation records]), so the restore
  is expected to take seconds to minutes [A].
- Timing: outside Bullet Bricks working hours and at least one hour away from the 21:00 UTC backup.
- Monitoring: production `/health` and `/health/db` through nginx every minute, plus load average and `MemAvailable`.
  **Abort** on any failed health check, load average above 1.5 for five minutes, or `MemAvailable` below 500 MB. Abort =
  `down` on the drill project; production is not touched.

**Procedure.**

1. Pre-flight: thresholds; record `df -k /`, `docker ps` (production container names, IDs and start times),
   `docker volume ls`, `docker network ls`; confirm that no resource with the `ff360-restore-drill` or
   `ff360-restore-rehearsal` prefix exists (if one does, stop; clean it up only with separate approval); record the
   production db image ID.
2. Create `<WORK>` and check it; generate the password file; write `compose.yaml`.
3. Download the latest scheduled archive with the read-only key; record its size and SHA-256; `pg_restore --list` must
   succeed.
4. Start the drill project; restore following db_privileges.md §9 (roles first, apply with `expected_revision=none`,
   `pg_restore --exit-on-error --single-transaction`, apply with the restored revision, then
   `verify_db_privileges.sql`). Stop on the first error.
5. Checks: privilege verification passes; Alembic revision equals production's; per-table row counts equal the
   archive's data (counted from the archive with `pg_restore -f -`, by a script reviewed and committed first); for every
   organization, debit total equals credit total in `ledger_entries` (recorded as yes/no only).
6. Record durations, archive size and the monitoring log.

**Cleanup and its verification.**

| Step | Verification (all must hold) |
|---|---|
| `sudo docker compose -p ff360-restore-drill -f <WORK>/compose.yaml down --volumes --remove-orphans` | `sudo docker ps -a --filter label=ff360.restore-drill` is empty |
| | `sudo docker volume ls --filter label=ff360.restore-drill` is empty |
| | `sudo docker network ls --filter name=ff360-restore-drill` is empty |
| Remove `<WORK>` only after re-checking it is the recorded absolute path, a real directory owned by `mukesh`, containing only the allowed files | `test ! -e <WORK>`; `ls -d /var/tmp/ff360-restore-drill-*` finds nothing |
| Production unchanged | `sudo docker ps` shows the same production container IDs and start times as the pre-flight (no restarts); `/health` and `/health/db` succeed |
| Disk | `df -k /` within 100 MB of the pre-flight value |
| Credentials | Read-only B2 key deleted in the Backblaze console; drill passwords gone with `<WORK>` |

**Evidence** (tracker, no business data): date, run ID, archive date, size and SHA-256 prefix, durations, revision
match, row-count and balance results, privilege verification, monitoring summary, each cleanup verification, operator.

**Approval.** The plan was accepted with W0 (C25, C36). Execution remains **unauthorized**: it needs a separate
approval, and RK-32 must first be resolved by the owner verifying (and, with approval, removing) any Stage 23
containers, volumes and networks.
It is repeated before W2 if the schema has changed since. The drill database is a verification step, not a demo
environment (C12 is unaffected).

### 13.9 Database roles and privileges (C28) [I unless marked]

**Current model** (`backend/scripts/apply_db_privileges.sql`; production cutover recorded in FactoryFlow360
`docs/backend/production_deployment.md` §48, release `v3.16.0-db-role-separation`, 2026-12-03):

| Role | Attributes | Used by | Privileges |
|---|---|---|---|
| `factoryflow` | Superuser; owns the database (`verify_db_privileges.sql` expects this) | The owner only: privilege scripts, backups, restore, break-glass | Everything |
| `factoryflow_owner` | `NOLOGIN`, no superuser, no `CREATEDB`, no `CREATEROLE`, no `BYPASSRLS` | Nobody logs in as it | Owns every table and sequence; `CREATE` on schema `public` |
| `factoryflow_migrator` | `LOGIN`, no superuser, connection limit 3; member of `factoryflow_owner` with `SET` but not `INHERIT` | Alembic (the `migrator` service), and the owner-run scripts of §13.10 | Nothing directly; DDL and owner rights only after `SET LOCAL ROLE factoryflow_owner` inside a transaction |
| `factoryflow_app` | `LOGIN`, no superuser, no `CREATEDB`, no `CREATEROLE`, no `REPLICATION`, no `BYPASSRLS`, `NOINHERIT`, connection limit 25 | The backend, for every API request, including Platform Staff (Console) requests | `USAGE` on schema `public` (no `CREATE`); `SELECT, INSERT, UPDATE, DELETE` on tables except: no access to `alembic_version`, and only `SELECT, INSERT` on `platform_audit_events` (`apply_db_privileges.sql:344–352`) |

So the runtime role is **not a superuser, not the database owner and not a table owner**, and it cannot run DDL.

**What is verified, and how.**

- [Doc] §48 records that production's backend connects as `factoryflow_app` and that `verify_db_privileges.sql` reported
  "verified, no violations" on 2026-12-03.
- [I, VPS read] The production Compose file gives the backend `APP_DB_USER`/`APP_DB_PASSWORD` and the migrator
  `MIGRATOR_DB_USER`/`MIGRATOR_DB_PASSWORD`; the values are in `docker-compose.prod.env` (mode 600, `mukesh`), which
  `claudeops` cannot read.
- **Not re-verified in this session:** checking the live roles needs the database superuser through Docker, which only
  the owner has. Owner-run, **read-only** re-verification (before any backend release for this project; W1b step 0):
  1. `verify_db_privileges.sql` (it runs in a `READ ONLY` transaction and rolls back [I, script header]):
     `sudo docker compose --env-file docker-compose.prod.env exec -T db psql -X -U factoryflow -d factoryflow360 -v expected_db=factoryflow360 -v expected_revision=0019 < backend/scripts/verify_db_privileges.sql`
     → expected "verify_db_privileges: verified, no violations".
  2. Which role the running backend uses: `SELECT usename, count(*) FROM pg_stat_activity WHERE datname =
     current_database() GROUP BY usename;` → the backend's connections are `factoryflow_app`.
  3. Role attributes and ownership: `SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls, rolinherit
     FROM pg_roles WHERE rolname LIKE 'factoryflow%';` and `SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname
     = current_database();`
  The output is recorded in the tracker (it contains no secrets).

**Privileges for the new tables (BE-17) [P].** The default privileges give `factoryflow_app` full DML on any new table,
and the earlier work found that they can silently re-widen a table that is recreated. So, in the same release as each
migration:

| Table | `factoryflow_app` | Written by |
|---|---|---|
| `web_erp_organization_access` | `SELECT, INSERT, UPDATE` | Backend, after the staff permission check |
| `web_erp_organization_access_events`, `web_erp_sign_in_events`, `organization_reset_events` | `SELECT, INSERT` | Backend (append-only) |
| `platform_staff_permissions`, `platform_staff_permission_events`, `organization_reset_protection`, `organization_reset_protection_events` | `SELECT` | Owner-run scripts as `factoryflow_migrator` → `factoryflow_owner` |

- `apply_db_privileges.sql` revokes the extra privileges after its general grant (as it does for
  `platform_audit_events`), and `verify_db_privileges.sql` gains these tables in its exact-privilege check (the `CASE`
  that today lists `alembic_version` and `platform_audit_events`).
- Run apply and verify after every migration, as the privilege-separation runbook requires.

**Separation by duty.**

| Duty | Database role | Application-level control |
|---|---|---|
| Runtime (Flutter, Workforce, Web ERP, Console requests) | `factoryflow_app` | Token audiences, roles, allow-list, staff permission |
| Migrations | `factoryflow_migrator` → `factoryflow_owner` | Run by the owner through the `migrator` service |
| Platform administration of access and protection (grant permission, lift or restore reset protection) | `factoryflow_migrator` → `factoryflow_owner`, through the owner-run scripts | Only the owner as `mukesh` (§13.10) |
| Database administration (privilege scripts, backup, restore) | `factoryflow` | Only the owner |

Day-to-day Platform Staff actions in the Console (enable or revoke Web ERP access) run as `factoryflow_app` and are
controlled by `MANAGE_ORGANIZATION_WEB_ACCESS`, not by a database role.

**Demonstrating that the runtime role cannot alter or delete audit history (AC-DB).**

1. **Locally, automated:** extend `backend/tests/db_privileges/` (which runs against a disposable PostgreSQL when
   `PRIVILEGE_TEST_HOST` is set) so that, connected as `factoryflow_app`, `UPDATE`, `DELETE` and `TRUNCATE` on every
   history and event table fail with "permission denied", and `INSERT`, `UPDATE` and `DELETE` on the permission and
   protection tables fail too.
2. **In production, read-only, by the owner after the release:** `verify_db_privileges.sql` passes with the new tables
   in its exact-privilege check, and `SELECT has_table_privilege('factoryflow_app', t, p)` is false for every forbidden
   pair (the catalog is the proof; nothing is written).
3. **Optional, owner-approved:** a negative probe as `factoryflow_app` inside `BEGIN … ROLLBACK`, using a statement
   that matches no rows (for example `UPDATE web_erp_organization_access_events SET reason = reason WHERE false`),
   which must fail with "permission denied". No row can change even if it did not fail.

**Coordination with the privilege-separation work.** The same scripts and runbook are extended, not replaced:
`apply_db_privileges.sql`, `verify_db_privileges.sql`, `backend/tests/db_privileges/`, and FactoryFlow360
`docs/ops/db_privileges.md`. Its known open points stay open and are not claimed fixed here: rollback (§7) and
roll-forward have not been exercised in production, no post-cutover dump has been restored (C16 covers this), and
organization deletion fails when audit rows exist (F-20).

### 13.10 Script execution boundary (C30) [I for current access, P for the scripts]

- **Who runs them:** the permission-grant script and the reset-protection script (grant or revoke
  `MANAGE_ORGANIZATION_WEB_ACCESS`; protect, lift with expiry, or restore protection) are run **only by the owner**,
  logged in as `mukesh`, on the VPS, after approval of that specific change.
- **How they run:** through the production `migrator` service (`sudo docker compose --env-file docker-compose.prod.env
  run --rm migrator python scripts/<script>.py …`), so they use `MIGRATOR_DB_USER`/`MIGRATOR_DB_PASSWORD` and
  `SET LOCAL ROLE factoryflow_owner`. Each script shows the organization or staff account by name and ID, asks the owner
  to type the name to confirm, writes the change and its history row in one transaction, and prints the result.
- **Why Claude cannot run them [I, VPS read 2026-12-10]:** `claudeops` is not in the `docker` group and has no `sudo`;
  `docker-compose.prod.env` (holding the migrator password) is mode 600 owned by `mukesh`; `/home/mukesh` is mode 750.
- **Claude does not:** run these scripts anywhere; ask for, read or store the migrator, superuser or application
  passwords or the B2 keys; ask for `claudeops` to be given Docker, `sudo` or read access to the environment file. The
  scripts' logic lives in backend functions covered by automated tests on local disposable databases; the scripts are
  thin wrappers that only the owner runs.
- **What would break this boundary:** adding `claudeops` to the `docker` group (equivalent to root), granting it
  `sudo`, or making the environment file readable to it. None of these may be done.
## 14. Gates

### 14.1 Overview

| Gate | Unlocks | Approval |
|---|---|---|
| W0 | Implementation starts | Owner accepts this ADR |
| W1a | First deployment of the web application (no API access) | O24 decided; owner approves the Pages project and the hostname |
| W1b | The Web ERP may call the production API, for **Nityagati Demo only** | Owner approves after the W1b evidence |
| W2 | **Production Safety Gate (C11)**: Bullet Bricks may use the Web ERP | Evidence recorded, then **explicit owner approval** |
| W3 | Release `erp-v1.0.0` | Owner approves the tag |

Deployments never change which organizations may use the Web ERP.

### 14.2 Gate W0: acceptance checklist

The owner accepts W0 explicitly. Acceptance covers the items below; each is marked accepted, amended or deferred in the
tracker.

| # | Item | Where |
|---|---|---|
| W0-1 | ADR-0009 as a whole, with decisions C1–C6 and C8–C31 and C7 withdrawn | §2 |
| W0-2 | Token architecture: three audiences, route classes, the token acceptance table, the 24-hour mobile transition, refusal of tokens without an audience on Web ERP and platform routes | §6.4.3, Appendix A |
| W0-3 | WORKER remediation plan (observe, then enforce, before W1b) | §6.4.4 |
| W0-4 | Allow-list, `MANAGE_ORGANIZATION_WEB_ACCESS`, append-only histories and sign-in events | §13.1 |
| W0-5 | Database role model, privileges for the new tables, and the AC-DB demonstration | §13.9 |
| W0-6 | Script execution boundary | §13.10 |
| W0-7 | Demo test identities (design; creation separately approved) | §13.2 |
| W0-8 | Bullet Bricks safeguards: primary safeguards and supplementary fingerprints | §13.7 |
| W0-9 | Reset safeguards, the replacement procedure and the Workforce recovery steps | §13.4.2–13.4.4 |
| W0-10 | Restore-drill plan (directory, ownership, permissions, read-only key, Compose project, internal network, no ports, limits, abort criteria, cleanup verification) | §13.8 |
| W0-11 | Backend readiness items BE-1 to BE-17 | §8 |
| W0-12 | Gate sequence W1a, W1b (steps 0–14), W2, W3 | §14 |
| W0-13 | Acceptance criteria AC-ISO, AC-AUTH, AC-WRK, AC-FLT, AC-BB, AC-RST, AC-DR, AC-DB | §15 |
| W0-14 | Acknowledgement of what stays open after W0 (§19), in particular O24 (nothing is deployed until decided) [Clarified 2026-12-20: Web ERP deployment only], O26 and O31 | §19 |

Not part of W0 and each separately approved later: any implementation, release, migration, privilege change, account
creation, script execution, production query, reset and the restore drill.

**Acceptance record (S6, 2026-12-10).** The owner accepted ADR-0009 (fifth revision) as gate W0. Items W0-1 to W0-14
are accepted, with these qualifications:

| Qualification | Effect |
|---|---|
| Q1 (W0-5) | The PostgreSQL role model is the **target design**. Current production privileges remain **unverified**; the three read-only checks (§13.9) are reviewed before any database privilege change (C33) |
| Q2 (O26) | O26 stays open. The default-protected model with Nityagati Demo explicitly resettable is accepted in principle. Bullet Bricks' existing reset functionality is not removed, and production reset protection is not changed, until the replacement recovery procedure is reviewed and separately approved (C34) |
| Q3 (O31) | O31 stays open. Investigate the five shared-key routes and their dependencies (§6.4.5); do not unset production keys until their usage is established; resolve retirement or replacement before W1b completes (C35) |
| Q4 (drill) | The restore-drill plan is accepted; execution is unauthorized. RK-32 is resolved by verifying the earlier Stage 23 containers, volumes and networks before any new drill (C36) |

W0 is **architecture approval only** (C32). Still open: O3–O19 (except those decided), O22, O24, O26, O27, O28, O31,
O32 and the source of the demo numbers in O20 (§19).

### 14.3 Gate W1a: deployment pipeline

- O24 decided; O8 decided.
- Pages project and hostname created as approved; headers and CSP verified.
- No production CORS change; the browser app cannot reach the API.
- First deployment verified not to trigger other Pages projects.

### 14.4 Gate W1b: demo connection to the shared production API

In this order. Each step has its evidence recorded before the next starts.

0. **Owner-run read-only privilege re-verification** (§13.9) recorded and reviewed (C33); RK-32 resolved (C36); O31
   usage established (C35).
1. **Restore drill** executed under the approved plan, after its separate execution approval, and passed (AC-DR).
   (C16, C25, C31, C36)
2. **BE-13** released; production `APP_ENVIRONMENT` set.
3. **Replacement procedure approved** (§13.4.3); **BE-15, BE-11 and BE-17** released; privilege scripts applied and
   verified; **Bullet Bricks reset and deletion protection set** by the owner with the script; AC-RST and AC-DB passed.
4. **BE-14** observe release; observation period reviewed; role changes decided by the owner; enforcement released;
   AC-WRK and AC-FLT passed.
5. **BE-9, BE-10 and BE-16** released; access, permission and event tables empty; privilege changes applied and
   verified (AC-DB); AC-AUTH passed; Platform Staff signed in again with audience tokens; customer tokens without `aud`
   refused after the 24-hour transition.
6. **AC-ISO** passed for every Wave A route, and AC-FLT for this release.
7. **Demo test identities** created as approved (§13.2).
8. **Operational evidence baseline** recorded (§13.7), and fingerprint B0 (supplementary).
9. **`MANAGE_ORGANIZATION_WEB_ACCESS` granted** to the designated Platform Staff account with the owner-run script.
10. **Nityagati Demo enabled** by that account, with a recorded reason. Bullet Bricks has no access row.
11. **Production checks with demo identities only:** each web role signs in; the Demo Worker is refused on the Web ERP
    and on ERP routes, and the Workforce app still works for it; a mobile token is refused on a Web ERP request; a Web
    ERP token is refused on a mobile-only route. No Bullet Bricks account is used.
12. **nginx login limit** for the Web ERP sign-in route.
13. **O31 resolved and applied** as decided (retirement or replacement of the shared-key routes), before W1b completes
    (C35). Decided: C37 (2026-12-18). Applied when the retirement is released and the production keys are removed, each
    separately approved.
14. **Last:** the production CORS change (`https://app.nityagati.com` added, admin origin kept) with the 429 CORS
    change, following the G3 procedure; preflights verified for both origins.

### 14.5 Gate W2: Production Safety Gate (C11)

Each check needs recorded evidence. None may be marked passed without it.

| Check (C11) | Required evidence [P] |
|---|---|
| Organization isolation | AC-ISO passed for every route used by v1 (Waves A and B), on the release candidate; web end-to-end tests show another organization's records return 404 or 403; AC-BB passed since B0 |
| Role authorization | AC-AUTH, AC-WRK and AC-DB passed on the release candidate, including every row of Appendix A for all roles and all token types |
| Transaction integrity | BE-3, BE-4 and BE-5 released; IST boundary tests; concurrent-save tests; each Wave B voucher entered on the web produces the same `ledger_entries` and `stock_transactions` as the same voucher entered on Android, both in Nityagati Demo; closed-day and approval paths verified |
| Flutter regression | AC-FLT passed for the release that W2 runs on; the Bullet Bricks pilot unaffected |
| Audit history | BE-6 released; in Nityagati Demo, create, edit and delete each record the correct actor, and the history survives a delete; access, permission, sign-in and reset records complete |
| Backup and recovery | Restore drill passed, repeated if the schema changed since W1b; a fresh verified backup taken immediately before connection |

Also required for W2 [P]: 429 CORS verified in a browser; finding 29 decided; the Bullet Bricks owner informed and
agreeing to web use.

### 14.6 Connection procedure (after W2 approval) [P]

1. Take and verify a fresh production backup.
2. A Platform Staff account holding `MANAGE_ORGANIZATION_WEB_ACCESS` enables Bullet Bricks, with the W2 approval as the
   recorded reason. Reset protection stays in place.
3. The project owner performs a read-only check with a Bullet Bricks account, then one controlled transaction, and
   compares it with the Flutter app.
4. Record the evidence in the tracker and [status.md](../project/status.md).

### 14.7 Disconnect procedure [P]

Defined and rehearsed with Nityagati Demo before W2: the permitted Platform Staff account sets the organization's
status to `REVOKED` with a reason. Its Web ERP sessions end on their next request; mobile use continues. Disconnecting
changes no business data.

### 14.8 Gate W3: `erp-v1.0.0`

- Waves A and B complete and running on Bullet Bricks for an agreed pilot period, [Open] O12 (recommendation: two weeks
  with no data corrections).
- Documentation updated; annotated tag `erp-v1.0.0` (the `admin-v1.0.0` convention).

## 15. Testing and acceptance criteria

[Confirmed] C18 requires explicit criteria. Their contents are [P]. Backend tests run only on local disposable
databases created by the test suites, never on production. Evidence for each criterion records what was run, where,
against which commit, and the result.

### 15.1 AC-ISO: cross-organization isolation

Fixture: two organizations, A and B, each with rows in every business table (including adjustments and requests), users
in all six roles, and at least one closed day.

| ID | Criterion |
|---|---|
| ISO-1 | For every list, report, dashboard, stock, ledger and outstanding route a Web ERP token may call, a user of A sees no row, total or count derived from B's data; A's totals equal totals computed from A's data alone |
| ISO-2 | Every detail, update and delete route called by A with a B record ID returns 404 (or 403), the response contains no B data, and B's rows are unchanged (digest) |
| ISO-3 | Every create and update route called by A with B's party, product, ledger account, unit, order or worker IDs is refused (4xx) and writes no row in A or B |
| ISO-4 | Postings made by A reference only A's ledger accounts; A's stock is unaffected by B's movements; debit total equals credit total in each organization |
| ISO-5 | A's and B's voucher sequences are independent |
| ISO-6 | ISO-1 to ISO-3 pass with both mobile and Web ERP tokens |
| ISO-7 | Coverage: a test fails if any route classed "Mobile and Web" has no isolation test |

Gate: Wave A routes before W1b; every route used by v1 before W2.

### 15.2 AC-AUTH: Web ERP authorization and token separation

| ID | Criterion |
|---|---|
| AUTH-1 | Web ERP sign-in for an enabled organization succeeds for each of the five roles, and the token's `aud` is `nityagati-erp-web`; WORKER gets 403 `WEB_ERP_ROLE_NOT_ALLOWED` and no token; an organization without a row, or `REVOKED`, gets 403 `WEB_ERP_ORGANIZATION_NOT_ENABLED` and no token; a wrong password gets the same 401 as mobile; each outcome after the password check writes one sign-in event |
| AUTH-2 | With a Web ERP token: changing the membership to WORKER, revoking the organization, or deactivating the user or organization refuses the next request |
| AUTH-3 | Fail closed: a simulated read error refuses (503); an unknown status refuses; no path treats an error as allowed |
| AUTH-4 | Every route is in the class table (the test enumerates the application's routes); a missing route fails the suite |
| AUTH-5 | A Web ERP token is refused (403 `TOKEN_TYPE_NOT_PERMITTED`) on every "Mobile only" route; a mobile token is refused the same way on a "Web only" route (tested with a test-only route until a real one exists); both are refused on platform routes |
| AUTH-6 | For every "Mobile and Web" route, a table-driven test per role and per token type matches Appendix A, with default templates and with a widened MANAGER template for template-gated routes |
| AUTH-7 | Tokens without `aud` are accepted as mobile only if issued before the cut-off, and refused after it; they are never accepted as Web ERP tokens; a token whose `aud` was altered fails signature verification |
| AUTH-8 | `POST /auth/login` with the Web ERP `Origin` is refused |
| AUTH-9 | Only a Platform Staff account with `MANAGE_ORGANIZATION_WEB_ACCESS` can change access; an active account without it gets 403; customer tokens of every role are refused; each change writes exactly one history row in the same transaction; a no-op change returns 409 |
| AUTH-10 | Privilege verification: `factoryflow_app` cannot update or delete any history or event row, cannot delete access rows, and cannot insert, update or delete permission or reset-protection rows (AC-DB) |
| AUTH-11 | Platform Staff routes accept only staff tokens with `aud` `nityagati-platform-staff`; staff tokens without `aud`, customer tokens of every audience and tokens without `aud` are refused (401) |
| AUTH-12 | Customer tokens without `aud` issued before the cut-off are accepted on "Mobile only" and "Mobile and Web" routes and refused on "Web only" routes and the Web ERP sign-in; all are refused after the transition; any unknown audience is refused everywhere |

Gate: all before W1b; repeated for W2.

### 15.2a AC-DB: database privileges

| ID | Criterion |
|---|---|
| DB-1 | Production re-verification (§13.9) recorded before the first release: verify passes; the backend connects as `factoryflow_app`; `factoryflow_app` is not a superuser, does not own the database or any table, and has no `CREATEDB`, `CREATEROLE` or `BYPASSRLS` |
| DB-2 | Local automated tests: as `factoryflow_app`, `UPDATE`, `DELETE` and `TRUNCATE` on every history and event table fail; `INSERT`, `UPDATE` and `DELETE` on the permission and protection tables fail; permitted inserts succeed |
| DB-3 | `verify_db_privileges.sql` includes every new table in its exact-privilege check and passes locally and, after each migration, in production |
| DB-4 | In production after the release, `has_table_privilege` is false for every forbidden pair of §13.9 (read-only) |
| DB-5 | The owner-run scripts work only through the migrator role; run as `factoryflow_app` they fail |

### 15.3 AC-WRK: WORKER remediation

| ID | Criterion |
|---|---|
| WRK-1 | A WORKER mobile token succeeds on `GET /auth/me` and the four `/api/v1/workforce/me/*` routes (with a worker profile and entitlement) |
| WRK-2 | A WORKER mobile token gets 403 `ROLE_NOT_PERMITTED` on every other customer route (the test enumerates them from the class table) |
| WRK-3 | nityagati-workforce `flutter test` passes, and the Workforce device checklist (sign-in, attendance, ledger, attendance request) passes against the release |
| WRK-4 | For every other role and both token types, status codes on every route are identical before and after the release |
| WRK-5 | The observe-phase report was reviewed by the owner and every hit resolved before enforcement |

### 15.4 AC-FLT: Flutter and mobile regression

| ID | Criterion |
|---|---|
| FLT-1 | The full backend test suite passes on the release candidate |
| FLT-2 | OpenAPI comparison with the previous snapshot (BE-2): no path or method removed, no response field removed or retyped, no new required request field (except the reset `confirm_organization_id`, released with its Flutter change) |
| FLT-3 | `flutter analyze` and `flutter test` pass in FactoryFlow360 `frontend`; `flutter test` passes in nityagati-workforce |
| FLT-4 | Mobile-token behaviour unchanged: the status code for every route and every role with mobile tokens is identical before and after the release, except changes listed in the release notes and approved (for example BE-14) |
| FLT-5 | Device checklist against a local backend running the release: Flutter ERP sign-in for each non-WORKER role; sale, purchase, receipt and payment create, edit and delete; day close and reopen; approvals; reports. Workforce: WORKER sign-in, attendance, ledger, attendance request |
| FLT-6 | After the production release: the same checklist with demo identities only; no Bullet Bricks account is used; the Bullet Bricks owner reports no problem in normal use |

Gate: every production backend release for this project, including those for W1b and W2.

### 15.5 AC-BB: Bullet Bricks unchanged by Web ERP work

| ID | Criterion |
|---|---|
| BB-1 | Access prevention in place and tested: no access row, reset protection set, AC-AUTH, AC-WRK and AC-RST passed |
| BB-2 | AC-ISO passed for the release running in production |
| BB-3 | Operational audit evidence clean since the baseline: no `ENABLED` access event and no `TOKEN_ISSUED` sign-in event for Bullet Bricks before W2; no completed reset of Bullet Bricks; any refused attempt explained |
| BB-4 | No Bullet Bricks account used on the Web ERP before W2 (owner confirmation) |
| BB-5 | Supplementary: fingerprint checks recorded; any difference investigated and explained |
| BB-6 | Evidence recorded as §13.7 requires, with no business data in any repository |

Gate: BB-1 to BB-3 before W1b (baseline) and continuously; all before W2.

### 15.6 AC-RST: reset

| ID | Criterion |
|---|---|
| RST-1 | Organization A with rows in every business table, including all six adjustment tables (system and non-system ledgers; pending, approved and rejected requests), resets successfully |
| RST-2 | After the reset, every business table of A is empty (verification includes the six tables); default categories are re-created; system ledgers keep their IDs with zero opening balances |
| RST-3 | Organization B's row counts and digests are identical before and after A's reset |
| RST-4 | A's users, memberships, permission templates, entitlements, and Web ERP access, permission and event rows are unchanged |
| RST-5 | A failure injected in the middle rolls everything back; a wrong password or name is refused before anything is deleted |
| RST-6 | The coverage guard test passes, and fails when an unclassified organization-scoped table is added (demonstrated once) |
| RST-7 | A reset of a protected organization is refused on both reset routes and by deletion, before anything is deleted, even when called directly at the repository level |
| RST-8 | A request whose organization ID or name does not match the target is refused before anything is deleted |
| RST-9 | Every attempt (refused, completed, failed) writes exactly one `organization_reset_events` row |
| RST-10 | `factoryflow_app` cannot change reset protection (privilege verification, AUTH-10) |
| RST-11 | A protected organization cannot be deleted: the deletion route and `OrganizationDeletionService.delete` refuse before anything is deleted |
| RST-12 | Protection lifted with an expiry applies again automatically after the expiry; a lift without an expiry is refused by the script |
| RST-13 | Workforce after a demo reset: a surviving WORKER login gets 404; re-adding the worker with the same mobile re-enrols it (`ELIGIBLE_WORKER_FOUND`) and the Workforce app works again with the same password |

### 15.7 AC-DR: restore drill

| ID | Criterion |
|---|---|
| DR-0 | The drill plan (§13.8) was approved before execution |
| DR-1 | Archive downloaded from the off-VPS copy and restored without error, following db_privileges.md §9, in the isolated drill project |
| DR-2 | Privilege verification passes; Alembic revision equals production's |
| DR-3 | Row counts per table equal the archive's; every organization's ledger balances |
| DR-4 | Durations and size recorded |
| DR-5 | Drill containers, network, volume and archive copy removed and confirmed gone; disk back to its starting level |
| DR-6 | Production health checks passed throughout the drill; no abort criterion reached (or the drill was aborted as planned) |
| DR-7 | Pre-flight found no leftover `ff360-restore-drill` or `ff360-restore-rehearsal` resources (or they were removed under separate approval first) |
| DR-8 | The read-only B2 key could not write or delete (its capabilities recorded) and was deleted after the drill |
| DR-9 | Production container IDs and start times identical before and after; `<WORK>` checked as owned by `mukesh`, mode 700, before use and absent after |

### 15.8 Other testing [P]

- **Web app:** unit and component tests (transport, error mapping, auth guard, permission gating, print views rendered
  from API fixtures); CI type-check against regenerated types.
- **Backend:** tests for BE-3 (00:00–05:30 IST), BE-4 (per role), BE-5 (concurrent saves) and BE-6 (actors).
- **End to end:** on a local disposable seeded database: sign-in per role, each Wave B voucher create/edit/delete,
  closed day to approval request.
- **Demo testing (C9, C12, C17):** owner review of every wave in Nityagati Demo on production, through the applications
  only.
- **Web/Android parity:** as in gate W2.

## 16. Deferred and future

| Item | Label |
|---|---|
| GST on transactions | [Confirmed] C5 — deferred, not excluded |
| Excel and Tally import | [Confirmed] C5 — deferred, not excluded |
| Multiple organizations per user and organization switching | [Confirmed] C5 — deferred, not excluded |
| File uploads, logos, signatures | [Doc] API Arch §33 |
| Per-account login limiting (M2), lockout | [Doc] Auth Model Amendment A1 |
| Wave D: users and worker logins on the web | [P], after the credential policy (status.md open decision 4) |
| Backend PDFs; WhatsApp or email sharing; `.xlsx` and backend exports | [P] |
| Organization data reset and tools on the web | [P] |
| Refresh tokens, server-side sign-out, expiry warning | [P] |
| Billing or entitlement for Web ERP access | [Open] O13 |
| Optimistic concurrency; backend idempotency | [P] |
| Extraction to `packages/` | [P] (§7.4) |
| Durable audit of masters and settings | [P] |
| A demo flag on organizations | [P] not needed for v1 (F-14) |
| Single-organization restore procedure | [P] consider after W2 (F-23) |

## 17. Documentation reconciliation

### 17.1 `packages/api-client`

See §7.4.

### 17.2 Platform Admin namespace

- **Locked:** *API & Application Integration Architecture v1* (locked in FactoryFlow360 `a46e71e`, 2026-08-08) §8
  and §19 give the target `/api/v1/platform/admin/*`; §49 lists "Platform Admin namespace is
  `/api/v1/platform/admin/*`" as LOCKED.
- **Built [I]:**

  | Date | Commit | Routes |
  |---|---|---|
  | 2026-08-16 | `25d514f` | `/platform-admin/organizations` API-key routes (reset and deletion previews, business-data reset, deletion), `backend/app/api/platform_admin.py` |
  | 2026-09-05 | — | `/organization-provisioning` (API key) |
  | 2026-09-23 | `8c3f886` | `/platform-admin/auth` |
  | 2026-09-24 | — | `/platform-admin/staff`; staff `/platform-admin/organizations` |
  | 2026-09-25 | — | `/platform-admin/audit-events` |

- **No superseding record found** in the FactoryFlow360 decision log, the locked documents and their amendments, or the
  nityagati-web ADRs.
- **Depends on the built path:** the released Console (`admin-v1.0.0`), the production nginx rate limit for
  `POST /platform-admin/auth/login` (G2), and the operations and status documents.
- **[P]** Record in the FactoryFlow360 decision log that `/platform-admin/*` (and `/organization-provisioning` for the
  API-key provisioning route, retired by C37) supersede `/api/v1/platform/admin/*` as built. The rest of §19 stands.
  Paths are not moved. The proposed access-management routes (§13.1) follow the built namespace.

### 17.3 Versioning of routes that extend the ERP

- [Doc] §7 keeps existing ERP routes unversioned; §8 and §49 put new Nityagati surfaces under `/api/v1/`.
- [I] ERP routes added after the lock without a version: `/contras` and `/attendance-requests` (2026-08-15), the
  worker-balance routes (2026-08-18).
- [P] Routes that extend an existing ERP module remain unversioned; `/api/v1/` is for new products and platform
  surfaces (as `/api/v1/workforce/me`). Record in the decision log. The Web ERP sign-in path is confirmed at W0.

### 17.4 Conflicts with existing documents and earlier revisions

| Document | Conflict | Resolution |
|---|---|---|
| Transition Plan §25: "Never experiment directly on production" | C12 runs development testing on the production backend and database | C12 as limited by C17 (§2): controlled testing inside Nityagati Demo only, under §13 and §14. [P] Record in the decision log (tracker WEB-005) |
| Transition Plan §25: "Never deploy untagged development work as production" | The earlier C7 wording (every `develop` push to the customer hostname) | **[Open] O24.** C7 withdrawn (S4 item 7); options in §12.1 |
| API Arch §36: target `staging` environment and `staging-api.nityagati.com` | C12 rejects a separate environment for the Web ERP | [P] Record in the decision log that the Web ERP uses no staging environment; §36 remains a general target |
| *Authentication & Session Model v1* | Introduces token audiences, not described there | [P] Record the two audiences in the decision log; amend the model document if the owner wishes |
| [web-erp/README.md](../web-erp/README.md): "office and desktop use", indicative module order | C1, C3, C4 and §4.3 | Superseded on acceptance; README to be updated |
| [decisions/README.md](README.md): "add a row here" | No index row yet for this draft | Add when this ADR is accepted |
| [docs/README.md](../README.md) map | The new `docs/roadmap/` folder is not listed | Add when this ADR is accepted |
| [status.md](../project/status.md) "Deferred: … the Web ERP" | This ADR plans it | Update on acceptance |
| Fourth revision of this ADR | (1) Platform-only routes' authentication not described; no platform audience; (2) tokens without `aud` described as accepted "as mobile" without limiting them to mobile routes; (3) database privileges assumed from the earlier work, not documented; (4) the owner-run scripts' boundary not stated; (5) the reset replacement and Workforce recovery missing; (6) the drill without exact directory, permissions, cleanup checks and Compose specification | (1) §6.4.3, BE-16, O31 (C27); (2) acceptance table and AUTH-12 (C27); (3) §13.9, AC-DB (C28); (4) §13.10 (C30); (5) §13.4.3–13.4.4 (C29); (6) §13.8 (C31) |
| Third revision of this ADR | (1) C7 recorded as confirmed; (2) a single private `channel` claim, with mobile tokens unmarked; (3) WORKER over-permission left to a later separate decision; (4) any active Platform Staff account could change access; (5) the fingerprint as the main Bullet Bricks evidence; (6) reset protection optional; (7) the restore drill without an isolation and resource plan | (1) C7 withdrawn, O24; (2) explicit audiences for both token types and route classes (C19); (3) remediation plan before W1b (C20, BE-14); (4) `MANAGE_ORGANIZATION_WEB_ACCESS` (C21); (5) access prevention, tests and audit evidence primary (C23); (6) hard safeguard required (C24, BE-15); (7) §13.8 (C25) |
| Second revision of this ADR | CORS presented as an organization control; C7 presented as approving a §25 exception; "73 of 175 routes"; origin check as main mechanism; drill only at W2 | Corrected in the third revision |
| First revision of this ADR | Separate demo backend; "same roles as Flutter"; payroll "owner only"; users "6-digit generated passwords"; `test_database_isolation.py` cited as tenant-isolation evidence | Corrected in the second revision |

### 17.5 Stale documents (not changed by this ADR)

- nityagati-web: `README.md:19` ("Not yet deployed"); `docs/architecture/overview.md:51` (CORS "currently not
  configured"); ADR-0003 line 20 ("not yet deployed"); ADR-0007 line 4 ("uncommitted").
- FactoryFlow360: `docs/audits/AUTH_AUDIT.md` H4 (dependencies are now pinned) and M4 (organization deactivation is now
  enforced) still marked Open; API Arch §24 lists 7 of the 19 routes without a response schema (the real gap was 11,
  now documented locally, §22.2).

## 18. Rejected approaches

| Approach | Rejected by | Reason |
|---|---|---|
| A separate demo backend, demo database, VPS or deployment | Project owner, 2026-12-09 (C12) | Additional infrastructure cost and maintenance. Reopening needs an explicit owner decision |
| A duplicate Bullet Bricks database | Project owner (C10) | Both applications must share the same live data |
| Copying the Flutter UI | Project owner (C3) | The Web ERP has its own desktop-first interface |
| Web ERP access for WORKER accounts | Project owner (C4) | — |
| A WORKER restriction that also breaks the Workforce app | Project owner (C14) | The Workforce app's required functionality is preserved |
| Leaving WORKER over-permission as a later, separate decision | Project owner (C20) | Security issue; remediation planned before W1b |
| Procedural control only for organization access | Project owner (C13) | No technical refusal |
| A configuration-file or environment-variable allow-list | Project owner (C13) | Must be database-backed |
| Any active Platform Staff account may grant or revoke access | Project owner (C21) | A distinct permission is required |
| CORS, or the `Origin` header alone, as the access control | Project owner (C15) | Browser mechanisms; not authorization |
| Unmarked mobile tokens with only Web ERP tokens marked | Project owner (C19) | Both audiences explicit |
| Fingerprints as the primary Bullet Bricks safeguard | Project owner (C23) | Supplementary only |
| Arbitrary personal or customer numbers for demo accounts | Project owner (C22) | Dedicated test identities only |
| Claude running the permission-grant or reset-protection scripts, or holding their credentials | Project owner (C30) | Owner-only administrative boundary |
| Using the existing read-write backup credentials for the drill | Project owner (C31) | A read-only key only |
| Enforcing C4 only in web code | This ADR (§6.4), from web-erp/README.md | No business rule may exist only in web code |
| `localStorage` or httpOnly cookies for the v1 token | This ADR [P] (§6.2) | Shared office PCs; cookie auth needs backend and CORS changes |

## 19. Decision status

| # | Question | Status | Options and recommendation |
|---|---|---|---|
| O1 | How the backend keeps non-approved organizations out of the Web ERP | **Decided: C13** | Database-backed allow-list, default deny |
| O2 | Token separation and WORKER exclusion on the web | **Accepted at W0** (S6) as target design (§6.4.3, Appendix A) | — |
| O3 | Which transactions are "essential" for v1.0 | Open | Recommendation: sales, purchases, receipts, payments |
| O4 | Business-date implementation | Open | A backend helper fixed to Asia/Kolkata (recommended) / container `TZ`; check the production container first |
| O5 | Scope of the future-date rule | Open | Recommendation: non-owner-tier, all dated vouchers including attendance |
| O6 | Record the token audience (web or mobile) in the change history | Open | Possible with `aud` |
| O7 | Extra protection for the public deployment | Open | Cloudflare Access when available (D10) / none |
| O8 | Build watch path | Open | `apps/erp/*` (recommended) |
| O9 | Feedback channel and review cadence | Open | — |
| O10 | Should deployment wait for CI | Open | — |
| O11 | Minimum supported screen width | **Decided** (S9, 2026-12-25) | Designed for 1280 px; usable down to 1024 px; a notice below that |
| O12 | Pilot period before `erp-v1.0.0` | Open | Recommendation: two weeks without data corrections |
| O13 | Billing or entitlement for Web ERP access | Open | Not in v1; not as a separate product entitlement (§13.1) |
| O14 | Token storage | **Decided** (S8, 2026-12-25) | `sessionStorage`, key `nityagati_erp_customer_token` |
| O15 | Printing approach | Open | HTML print views now (recommended); backend PDFs later |
| O16 | Platform Admin namespace and ERP route versioning | Open | Accept as built (§17.2, §17.3) |
| O17 | `packages/api-client` | **Decided** (S8, 2026-12-25) | ERP types in `apps/erp` in v1 (§7.4) |
| O18 | Inactive-account 403 handling | **Decided** (S8, 2026-12-25) | Keep 403; end the session and show the inactive screen (§6.5, §11.2) |
| O19 | What unblocks Wave D | Open | A credential policy (status.md open decision 4, D9) |
| O20 | Demo test identities | **Design accepted at W0** (S6); open: source of the six controlled numbers; creation separately approved | — |
| O21 | Allow-list and permission design | **Accepted at W0** (S6) as target design (§13.1) | — |
| O22 | Interface preview before W1b | Open | Shell only / synthetic fixtures compiled into the build (§13.5) |
| O23 | Bullet Bricks safeguards and evidence | **Accepted at W0** (S6) as target design (§13.7) | — |
| O24 | Deployment trigger and production promotion for the web application | **Open** (C7 withdrawn) | Options in §12.1; nothing decided |
| O25 | WORKER remediation plan and timing | **Accepted at W0** (S6): observe (7 days proposed), then enforce before W1b (§6.4.4) | Each release separately authorized |
| O26 | Reset protection: final approval, and whether protection may be applied before single-organization recovery (B2) exists | **Open** (C29, C34). Default-protected model with Nityagati Demo resettable accepted in principle; no production change until the replacement procedure is separately approved | Apply protection without waiting for B2 |
| O27 | Database access for the supplementary fingerprint | Open | Read-only session as `factoryflow_app` (recommended) / dedicated SELECT-only role |
| O28 | User interface for managing the allow-list | Open | API at W1b; Console section before W2 (recommended) |
| O29 | How `MANAGE_ORGANIZATION_WEB_ACCESS` and reset protection are granted | **Decided: C30** | Owner-run scripts through the migrator role, run only by the owner as `mukesh` |
| O30 | Backblaze B2 key used by the restore drill | **Decided: C31** | A separate read-only key, deleted after the drill |
| O31 | Shared static API keys for Platform Admin reset/deletion and provisioning | **Decided: C37** (S7, 2026-12-18): retire all five routes; OWNER self-service reset and Console provisioning stay; deletion dormant. Implemented locally, not released (§22.7). Production keys stay set until a separately approved release and key removal. Evidence §6.4.5: both keys active; no use in the available log windows (nginx from 2026-11-27, backend from 2026-12-09); historical provisioning use confirmed (owner, 2026-09-07); Platform Admin key history, other copies and sharing unknown | Retire all five (C37); replace a capability with a Platform Staff permission only if a concrete need appears |
| O32 | Restore-drill tooling | Open | Adapt the reviewed Stage 23 toolkit to the §13.8 Compose specification (recommended) / new script reusing its checks |

## 20. Consequences

- One source of business truth; no web-only rules; the Workforce app's required functionality preserved (C14).
- No new infrastructure (C12). The cost moves into backend controls (BE-9 to BE-15) and operating rules (§13).
- The backend, not CORS, decides who may use the Web ERP (C13, C15); every token states its audience (C19); access can
  be granted and revoked per organization only by a permitted staff account, with durable history (C21).
- WORKER loses all ERP access outside the Workforce routes (C20). Any WORKER who genuinely uses the Flutter ERP needs a
  role change first (§6.4.4).
- Bullet Bricks gains a hard reset protection and its owner loses the self-service reset (C24).
- No Web ERP deployment or production promotion until O24 is decided; production API access waits for W1b; Bullet Bricks waits for W2.
- Isolation rests on application code. Code reading found no cross-organization path, but tests must prove it before
  W1b (Wave A) and W2 (all of v1).
- Costs: transactions wait for backend work; document layouts exist in two applications; each tab needs its own
  sign-in; demo testing adds a small load to a 1-vCPU production host; new routes need classifying before any token
  may use them; owner-run scripts are needed for permissions and reset protection.

## 21. What changes and what does not

**Does not change:**

- No route is renamed or removed, except the five shared-key routes retired by C37 (O31; approved exception,
  2026-12-18); no response field is removed or changed.
- The Console, `admin.nityagati.com` and the Platform Staff boundary (one permission is added).
- ADR-0008 hostnames.
- `LedgerPostingService` for every posting; stock only from `StockTransaction`; organization isolation.
- ADR-0006: independent installs, no root workspace.
- One production backend and one production database (C10, C12). No duplicate Bullet Bricks database.

**Changes for mobile users (deliberate, approved in direction):**

- Tokens carry an audience; tokens without one stop working 24 hours after the release (they expire naturally).
- WORKER can no longer call ERP routes outside the Workforce app's set (C20).
- Organizations under reset protection, including Bullet Bricks, can no longer be reset (C24).
- The self-service reset request gains `confirm_organization_id` (coordinated Flutter release).
- Platform Staff sign in to the Console once more after BE-16 (their old tokens lack the audience).

## 22. Implementation record

Status vocabulary: **implemented** (code written), **tested** (tests passed locally), **reviewed**, **committed**,
**released**. **Steps 1–5 are reviewed and committed to FactoryFlow360's local `develop` (owner approval, 2026-12-10),
six commits on `fd896cb`: `d064177` (BE-2), `9e864df` (BE-1), `1bc07f2` (BE-13), `e9c5257` (route classification), `16ac8a9` (BE-12 Wave A), `d80cfab` (docs). Not pushed (`origin/develop` still `fd896cb`), not released.** Evidence is in FactoryFlow360 at `fd896cb` plus the uncommitted
working-tree changes listed in `docs/backend/web_erp_backend_readiness.md`; test runs used disposable local
databases only. **Update 2026-12-18:** all six pushed to `origin/develop` together with the O31 commit (§22.7); not
released.

### 22.0 Steps 1–5 of the implementation sequence (tracker §B.1) — implemented and tested locally, 2026-12-10

Authorized by the owner on 2026-12-10 as local development only.

| Test run | Result |
|---|---|
| Full backend suite before the change | 2046 passed, 579 skipped, 0 failed |
| Full backend suite after the change | **2579 passed, 579 skipped, 0 failed** (533 new tests; the skips are unchanged) |
| New suites under the pinned FastAPI 0.136.3 (throwaway environment) | 432 passed, 1 skipped (the snapshot-freshness test skipped on a version mismatch); isolation suite 100 passed |
| **After review corrections (2026-12-10):** full backend suite | **2586 passed, 579 skipped, 0 failed** (7 more tests) |
| After review corrections: new suites under FastAPI 0.136.3 | 433 passed, **0 skipped** (the version skip was removed); isolation suite 107 passed |
| Mutation check of the contract validator | Type change, undocumented field, string-versus-number and nullable-type errors all detected |

No runtime behaviour changed for any client: response bodies, token handling, permissions, reset policy and database
privileges are unchanged, and the five O31 routes are still served.

### 22.1 BE-2: OpenAPI export and baseline

- `backend/scripts/export_openapi.py` exports the contract from the application object without a server, a database
  or real secrets (throwaway placeholders for import-time settings); the output is deterministic (sorted keys, LF).
- `backend/scripts/compare_openapi.py` implements AC-FLT-2 (breaking versus additive changes).
- Baseline: `backend/openapi/baseline/openapi-fd896cb.json`, taken from unchanged code (123 paths, 177 operations).
  Current snapshot: `backend/openapi/openapi.json`.
- **Baseline to current: 0 breaking changes, 11 additive** (the newly documented responses).
- Exports are byte-identical across runs and between FastAPI 0.138.1 (local) and 0.136.3 (pinned). The
  snapshot-freshness test therefore runs under both versions (a version-mismatch skip was removed after review).
- Future improvement (deferred by the owner): the comparison tool does not detect type changes of request fields or
  parameters, enum changes or `additionalProperties` changes (tracker WEB-223).
- Documentation: FactoryFlow360 `docs/backend/openapi_contract.md`.

### 22.2 BE-1: response documentation

- The 11 routes of §7.1 now document their 200 responses. The 8 routes answering `204 No Content` needed no change.
- **`responses=` instead of `response_model=`.** Tested before the change: `response_model=` re-serializes the body
  through Pydantic, which turned a Decimal `100` into `100.0` and dropped fields missing from the model. Flutter reads
  these responses, so either effect could break it. `responses={200: {"model": ...}}` changes the OpenAPI document
  only; the JSON on the wire is unchanged.
- Because `responses=` does not validate at run time, contract tests call each route against seeded data and validate
  the real JSON against the generated schema (types, integer versus number, nullability, nested lists, no
  undocumented fields).
- Two unused draft models (`DashboardSummary`, `PendingOrderRow`) were rewritten to the real shapes; `GET /outstanding`
  is documented with its string amounts (§7.3 correction).
- `GET /health` and `GET /health/db` remain undocumented by design.

### 22.3 Route classification (BE-9 part A, data only)

- `backend/app/core/route_classification.py` classifies all **177** routes (175 business, 2 health) exactly as
  Appendix A: Mobile and Web 142, Mobile only 15, Web only 0, Platform Staff 10, Platform Admin key 4, Provisioning key
  1, Public 5; with the Web ERP wave and the WORKER-permitted flag.
- **Not enforced:** nothing reads the table at request time yet.
- 363 tests: every served route is classified and every classified route is served; each class matches the route's
  real authentication dependency; counts match Appendix A; the O31 routes are still served.

### 22.4 BE-12: Wave A isolation (customer tokens)

`backend/tests/web_erp_isolation/` seeds organizations A and B through the API and covers all **55** Wave A routes
(ISO-7 coverage test).

| Criterion | Result |
|---|---|
| ISO-1: no trace of B (marker or any ID) in A's responses, with a positive control on B's own responses; B's IDs as query parameters: list filters return empty results with zero totals, single-record lookups (`/ledger`, `/ledger/latest`, product monthly summary) return 404 | Pass |
| ISO-2: detail, update, delete and restore of B's records, approval decisions on B's request and changing B's user's password are refused (404/403); B's data unchanged | Pass |
| ISO-3: A cannot create or update a product with B's unit or category; records A creates appear only in A | Pass |
| ISO-4: sixteen of A's reports (including valued register, valued summary, product monthly summary and latest ledger) are identical before and after B records new vouchers; valued reports contain only A's products and their cards equal their rows; the latest ledger contains only A's vouchers and its totals equal its entries; each organization's books balance | Pass |
| ISO-2 data integrity: B's party, product, unit, expense ledger, **Cash ledger**, organization and approval requests are unchanged after every refused write | Pass |
| ISO-5: voucher numbering independent per organization | Pass |

Tokens come from real sign-ins and carry the `membership_id` claim, as in production. The two nullable pending-order
fields are validated with real `null` values.

**No cross-organization defect was found.** The tests were shown to fail when defects are introduced: party and unit
lookups without the organization filter (10 failures); outstanding across organizations (2); valued-stock queries
across organizations (7); product lookup without the organization filter (6); ledger period summary resolved in the
ledger's own organization (4, of which 3 come from the strict query-ID checks added after review: the earlier "no
trace" check alone missed this leak); sign-in tokens without `membership_id` (1). A request log confirmed that all 55
Wave A routes are called. 83 isolation tests and 24 contract tests.

Limitations:

- **Positive control not applicable:** three routes (`/account-groups`, a global list; `/permissions/me`;
  `/reports/profit-loss`, totals only, so covered by the ISO-4 test) have no B-specific data to find.
- **Not yet covered:**
  - ISO-6 (Web ERP tokens do not exist yet);
  - roles other than OWNER and MANAGER, and restricted permission templates (AC-AUTH-6);
  - Waves B–D.

### 22.5 BE-13: destructive-script guard

- `reset_database.sh`, `reset_database.ps1`, `seed_database.py` and `seed_demo_data.py` run only when
  `APP_ENVIRONMENT` is `local` or `test`. Unset, empty or any other value refuses with exit status 3 before any
  database work. The process environment overrides `backend/.env`.
- Production sets no `APP_ENVIRONMENT`, so the scripts refuse there with no configuration change. Developers set
  `APP_ENVIRONMENT=local` in `backend/.env`.
- 50 tests, including Bash and Windows PowerShell runs of copies with stub `psql` and `python` (no database touched).
- **Not covered:** the legacy SQL files `001_recreate_users.sql` (drops tables), `001_migrate_users.sql` and
  `002_seed_owner.sql`, run by hand with `psql`; a guard cannot be added to plain SQL.
- **Pre-existing defect fixed:** `reset_database.ps1` had never parsed in Windows PowerShell 5.1. An em dash was read
  as a curly quote because the file had no byte-order mark; a UTF-8 byte-order mark was added and the text is
  unchanged.

### 22.6 Findings for later steps

- Environment drift: the local virtual environment had FastAPI 0.138.1; `requirements.txt` pins 0.136.3. The route
  walker supports both, and the new suites pass under both.
- Money as strings (§7.3) affects the Web ERP's generated types and formatting.

### 22.7 O31 retirement (C37, §B.1 step 12): committed and pushed, not released

[I, local, 2026-12-18] Implemented in FactoryFlow360's working tree on top of `d80cfab`. **Not committed, not pushed,
not released.** Production still serves all five routes, and both production keys are still set.

**Status update (later on 2026-12-18).** After the independent review and corrections below, and with the owner's
explicit approval, both repositories were committed locally: FactoryFlow360 `develop` `427585a`
(`feat(security)!: retire O31 shared-key API routes`, parent `d80cfab`) and nityagati-web `develop` `9c89a94`
(this ADR and the tracker, committed for the first time; parent `a91f904`). **Neither commit is pushed.** Nothing is
released or deployed: production still serves the five routes and both production keys stay set until a separately
approved release.

**Push (later on 2026-12-18).** With the owner's approval, both repositories were pushed to `origin/develop` as
fast-forwards after a fetch showed origin unchanged: FactoryFlow360 `fd896cb..427585a` (the six steps 1–5 commits and
`427585a`) and nityagati-web `a91f904..c52598d` (`9c89a94` and `c52598d`, which recorded the commit hashes). Neither
repository has a CI workflow, so the push started no build or deployment. **Still not released:** production still
serves the five routes and both production keys stay set until a separately approved release.

**Correction (2026-12-19).** The sentence above, "Neither repository has a CI workflow, so the push started no build
or deployment", is right for FactoryFlow360 and wrong for nityagati-web. FactoryFlow360 has no deployment automation:
production changes only through the manual, tagged procedure in its `production_deployment.md` §32. nityagati-web has
no GitHub workflow, but Cloudflare Pages Git integration builds the website (`nityagati-web`) and the Console
(`nityagati-admin`) on every push to `develop`, limited by build watch paths (`apps/website/*` and root build files;
`apps/admin/*`; `docs/management-console/deployment.md`). The nityagati-web pushes `a91f904..c52598d` and
`c52598d..7bb4f60` changed only `docs/`. Documentation-only pushes have shown "No deployment available" in both
projects (2026-12-09), so no build is expected from them; this was not checked in the Cloudflare dashboard. The
statement about production is unaffected: nothing was released.

**Clarification (2026-12-20).** The statements in this section that O31 is not released, that production still serves the
five routes, and the heading's "not released" describe the state when they were written. O31 has since been **deployed** to
production in FactoryFlow360 `v3.17.0-shared-key-retirement` (`58018a6`), as confirmed by the owner. **The O31 release is
not closed.** Rollback readiness, a formal closure condition (owner, 2026-12-20), and other closure items are open, and the
removal of the production keys (approval B) and the post-release records (approval C) are not approved. This clarification
changes no decision, approval or scope. Current record: FactoryFlow360 `docs/ops/o31_release_plan.md` §13–§14.

**Removed:**

- the five routes, their routers (`app/api/platform_admin.py`, `app/api/organization_provisioning.py`) and their
  registration in `app/main.py`;
- the two key dependencies (`app/dependencies/platform_admin.py`, `app/dependencies/organization_provisioning.py`);
- the route classes `PLATFORM_ADMIN_KEY` and `PROVISIONING_KEY` and their five rows. The table now has 172 routes:
  Mobile and Web 142, Mobile only 15, Platform Staff 10, Public 5;
- `backend/scripts/provision_organization.ps1`;
- both variables from `docker-compose.yml`, `docker-compose.env.example` and `backend/.env.example`.

**Kept:** the OWNER self-service reset and Console provisioning (their code is unchanged);
`OrganizationDataResetService`, `OrganizationDeletionService` (dormant: no route), `OrganizationProvisioningService`,
their schemas and `OrganizationPurgeRepository`; `log_audit_event` and every event name. No migration, no model change
and no data change; no audit record is deleted. F-20 is not fixed.

**Contract.** The OpenAPI snapshot has 172 operations on 119 paths. Against the `fd896cb` baseline there are exactly
five breaking changes, all "operation removed" for these routes. They are listed in
`backend/openapi/baseline/approved-breaking-changes.json`, registered as decision O31 in `compare_openapi.py`
(`APPROVED_DECISIONS`) and accepted by `compare_openapi.py --approved` (0 unapproved, 0 stale). The command itself
binds the approvals to the baseline (file name and SHA-256) and to the registered decision; an invalid approvals file
exits with status 2. The baseline file is unchanged, because it is what production serves; it is regenerated from the
released commit at release. Four component schemas used only by the retired routes leave the document
(`OrganizationResetRequest`, `OrganizationDeletionRequest`, `OrganizationDeletionResponse`,
`OrganizationProvisioningRequest`); the Console's `PlatformOrganizationCreateRequest` changes only its description
text. After removal `DELETE /platform-admin/organizations/{id}` answers 405 (the Platform Staff `GET` shares the
path); the other four answer 404.

**Tests.** The route tests for reset, deletion and provisioning now call the services directly
(`tests/platform_admin/`, `tests/organization_provisioning/`), keeping their assertions; they remain the main coverage
of the reset service that the OWNER self-service reset uses. The two key-authorization test files were removed. New:
`tests/route_classification/test_o31_retired_routes.py`.

Implementation run, before the review corrections below:

| Check (local, FastAPI 0.138.1) | Result |
|---|---|
| Full backend suite | **2603 passed, 579 skipped, 0 failed** (before: 2586 passed, 579 skipped). All 579 skips are the two privilege suites that need a disposable PostgreSQL 17 server, as before |
| Contract, classification and script-guard suites | 457 passed |
| Isolation suite (Wave A) | 107 passed |
| O31 retirement tests | 30 passed |
| Reset, deletion, provisioning, self-service reset, Console provisioning and platform audit suites | 114 passed |
| Compose configuration tests (Docker CLI available) | 64 passed |
| `compare_openapi.py --approved` | 5 approved breaking changes; 0 unapproved; 0 stale; exit 0 |
| `git diff --check` | Clean |

**Limits and findings.** The snapshot was generated with FastAPI 0.138.1, as before; the pinned 0.136.3 exports an
identical one (review below). The full suite was not run on 0.136.3, and production's exact Starlette version is not
verified (unpinned; 1.3.0 alongside 0.136.3 here, 1.3.1 locally). Unrelated and pre-existing: running
`tests/platform_staff_organizations` before `tests/platform_audit_events` in one process fails 38 tests at `d80cfab` as
well, because the audit-events fixture file sets `PLATFORM_STAFF_JWT_SECRET_KEY` on import; the normal order passes.
Not fixed here.

**At release (each separately approved; tracker WEB-220):** remove both variables from `docker-compose.prod.env` and
retire the two password-manager entries; regenerate the OpenAPI baseline from the released commit, and remove decision
O31 from the approvals file and from `compare_openapi.py`'s `APPROVED_DECISIONS`; update the production records and
the nityagati-web Console documents.

**Independent review and corrections (2026-12-18, local).** A read-only review of the whole change found no critical
or high finding (verdict: pass with findings). It re-ran the critical suites on the pinned FastAPI 0.136.3 (system
Python 3.12 with all twelve `requirements.txt` pins exact, Starlette 1.3.0): **712 passed, 0 failed**. Earlier
wording here said 0.136.3 could not be re-run because its environment was cleared; that was wrong (the scratch
environment was broken, and another existing one was usable). The owner authorized these corrections:

- the three atomicity tests (reset, deletion, provisioning) now assert that the 500 comes from the injected failure
  (exact error detail; the injected step ran, after real deletes or with the Owner flushed). A probe that makes each
  operation fail earlier with a different exception fails all three, where the old assertions passed;
- `compare_openapi.py --approved` enforces the approval itself, not only the test: registered decision, exact lines,
  whole decision, baseline name and SHA-256, strict file format (exit status 2 if invalid);
- stale comments corrected (`OrganizationSelfResetRequest`, `OrganizationResetRequest`) and two docstrings re-wrapped.
  The `OrganizationSelfResetRequest` docstring is the OWNER reset request's OpenAPI description, so the snapshot's
  only change is that description.

| Check after the corrections | Result |
|---|---|
| Full backend suite (FastAPI 0.138.1) | **2630 passed, 579 skipped, 0 failed** (27 new approvals-file tests) |
| Critical suites on FastAPI 0.136.3: route classification and contract 434, OWNER reset 13, reset and deletion services 15, provisioning 9, Console organizations 59, platform audit 18, key-isolation guard 4, Wave A isolation 107, authentication 80 | **739 passed, 0 failed**; full suite not run on 0.136.3 |
| `compare_openapi.py`, real baseline and snapshot | with `--approved`: exit 0 (5 approved, 0 unapproved, 0 stale); without: exit 1 |
| Negative probes (`--approved`) | sixth removal, modified operation, modified shared schema: exit 1; retired route re-added: exit 1 (stale); approvals widened to cover a further break, decision listed in part, unknown decision, other baseline name, same name with different content, malformed or missing file: exit 2; new operation: exit 0 (additive, unchanged behaviour) |
| `git diff --check` | Clean |

Production was neither changed nor tested.

## Appendix A. Route-by-route authorization matrix [I] with token types and roles [P]

**Source.** Generated on 2026-12-09 by importing the FactoryFlow360 application object at `fd896cb` locally and
reading each route's dependency tree (no server, no database). Production runs `4d85c94`, which has the same backend
code (§1). 177 routes: 175 business routes and two health checks. Workforce usage from nityagati-workforce `c761c6b`.

**Updated 2026-12-18 (C37).** The five shared-key routes are removed from the matrix and the rows renumbered: the code
now has 172 routes (170 business and two health checks). Production serves all 177 until the change is released.

**Columns.**

- **Current guard [I]:** the route's authorization dependency. "Signed in only" means `get_current_user` alone.
  "Master access" and "Report access" are checked against the organization's permission templates.
- **WORKER today [I]:** whether the current guard admits a WORKER token. "By template": WORKER resolves to the MANAGER
  template; the default seed allows master **view** and operational reports and denies master create, edit and delete
  and the financial reports (trial balance, P&L, balance sheet, stock valuation).
- **Workforce uses [I]:** whether nityagati-workforce calls the route.
- **Web wave [P]:** §4.3.
- **Token types [P]:** the route class of §6.4.3. Platform rows name their credential.
- **Mobile roles [P]:** roles permitted with a mobile token after BE-14. "All except WORKER": OWNER, ADMIN, MANAGER,
  ACCOUNTANT and SUPERVISOR. Template-gated routes: OWNER and ADMIN always; the other three by template; WORKER never.
- **Web roles [P]:** roles permitted with a Web ERP token. "All five": OWNER, ADMIN, MANAGER, ACCOUNTANT and
  SUPERVISOR. WORKER never obtains a Web ERP token.

**Summary.**

| Measure | Count |
|---|---|
| Routes | 172 (170 business + 2 health); 177 before C37 |
| Mobile and Web | 142 (Wave A 55, Wave B 24, Wave C 63) |
| Mobile only | 15 (Wave D 9, Workforce self-service 4, reset 2) |
| Web only | 0 today (new: none authenticated; `POST /auth/erp-web/login` is public) |
| Platform Staff token only | 10 (audience `nityagati-platform-staff` after BE-16) |
| API key only | 0 (the 4 Platform Admin key routes and the provisioning key route were retired by C37) |
| Public | 5 (`POST /auth/login`, `POST /platform-admin/auth/login`, legacy `POST /organizations`, 2 health) |
| WORKER today | 74 sign-in-only; 22 by template default; up to 29 more if widened; 4 Workforce routes with a worker profile |
| WORKER after BE-14 | `GET /auth/me` and the 4 Workforce routes (plus `POST /auth/login`); removed from 124 routes |

**Proposed new routes** (not in the table until built): `POST /auth/erp-web/login` (Public; issues Web ERP tokens);
`GET /platform-admin/organizations/{organization_id}/web-erp-access` (Platform Staff token; any active staff);
`PUT /platform-admin/organizations/{organization_id}/web-erp-access` (Platform Staff token plus
`MANAGE_ORGANIZATION_WEB_ACCESS`).

**Observations.**

- `GET /reports/cash-flow` is guarded only by sign-in, while the other financial reports use report access. Every web
  role can open it [I]. Whether that is intended is for the owner; it is not changed here.
- `GET /ledger-accounts` and its list variants are deliberately open to every role, because they back the account
  pickers (`services/permission_service.py`, comment on `LEDGER_ACCOUNT`).

| # | Route | Current guard [I] | WORKER today [I] | Workforce uses [I] | Web wave [P] | Token types [P] | Mobile roles [P] | Web roles [P] |
|---|---|---|---|---|---|---|---|---|
| 1 | `POST /auth/login` | none (public) | n/a | Yes | Not used: Web ERP has its own sign-in (§6.4) | Public (issues mobile tokens) | — | — |
| 2 | `GET /auth/me` | Signed in only | Yes | Yes | A | Mobile and Web | All six | All five |
| 3 | `GET /users` | Role: OWNER, ADMIN, MANAGER | No | No | D (deferred, O19) | Mobile only | OWNER, ADMIN, MANAGER | — |
| 4 | `GET /users/{user_id}` | Role: OWNER, ADMIN, MANAGER | No | No | D (deferred, O19) | Mobile only | OWNER, ADMIN, MANAGER | — |
| 5 | `POST /users` | Role: OWNER, ADMIN | No | No | D (deferred, O19) | Mobile only | OWNER, ADMIN | — |
| 6 | `PUT /users/{user_id}` | Role: OWNER, ADMIN | No | No | D (deferred, O19) | Mobile only | OWNER, ADMIN | — |
| 7 | `PATCH /users/{user_id}/status` | Role: OWNER, ADMIN | No | No | D (deferred, O19) | Mobile only | OWNER, ADMIN | — |
| 8 | `PATCH /users/{user_id}/password` | Signed in only | Yes | No | A (own password) | Mobile and Web | All except WORKER | All five |
| 9 | `DELETE /users/{user_id}` | Role: OWNER, ADMIN | No | No | D (deferred, O19) | Mobile only | OWNER, ADMIN | — |
| 10 | `POST /organizations` | none (public) | n/a | No | Not used (legacy bootstrap) | Public | — | — |
| 11 | `GET /organization` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 12 | `PUT /organization` | Role: OWNER | No | No | A | Mobile and Web | OWNER | OWNER |
| 13 | `GET /organization/reset-preview` | Role: OWNER | No | No | Not on web (mobile only) | Mobile only | OWNER | — |
| 14 | `POST /organization/reset-business-data` | Role: OWNER | No | No | Not on web (mobile only) | Mobile only | OWNER | — |
| 15 | `POST /parties` | Master access: PARTY create | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 16 | `GET /parties` | Master access: PARTY view | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 17 | `GET /parties/{party_id}` | Master access: PARTY view | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 18 | `PUT /parties/{party_id}` | Master access: PARTY edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 19 | `DELETE /parties/{party_id}` | Master access: PARTY delete | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 20 | `POST /parties/{party_id}/restore` | Master access: PARTY edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 21 | `PATCH /parties/{party_id}/opening-balance-adjustment` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 22 | `POST /parties/{party_id}/opening-balance-adjustment-requests` | Role: OWNER, ADMIN, MANAGER, ACCOUNTANT | No | No | C | Mobile and Web | OWNER, ADMIN, MANAGER, ACCOUNTANT | OWNER, ADMIN, MANAGER, ACCOUNTANT |
| 23 | `GET /parties/{party_id}/opening-balance-adjustment-requests` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 24 | `POST /parties/{party_id}/opening-balance-adjustment-requests/{request_id}/approve` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 25 | `POST /parties/{party_id}/opening-balance-adjustment-requests/{request_id}/reject` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 26 | `POST /parties/{party_id}/opening-balance-adjustment-requests/{request_id}/cancel` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 27 | `POST /products` | Master access: PRODUCT create | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 28 | `GET /products` | Master access: PRODUCT view | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 29 | `GET /products/{product_id}` | Master access: PRODUCT view | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 30 | `PUT /products/{product_id}` | Master access: PRODUCT edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 31 | `DELETE /products/{product_id}` | Master access: PRODUCT delete | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 32 | `POST /products/{product_id}/restore` | Master access: PRODUCT edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 33 | `PATCH /products/{product_id}/opening-stock-adjustment` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 34 | `POST /products/{product_id}/opening-stock-adjustment-requests` | Role: OWNER, ADMIN, MANAGER, ACCOUNTANT | No | No | C | Mobile and Web | OWNER, ADMIN, MANAGER, ACCOUNTANT | OWNER, ADMIN, MANAGER, ACCOUNTANT |
| 35 | `GET /products/{product_id}/opening-stock-adjustment-requests` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 36 | `POST /products/{product_id}/opening-stock-adjustment-requests/{request_id}/approve` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 37 | `POST /products/{product_id}/opening-stock-adjustment-requests/{request_id}/reject` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 38 | `POST /products/{product_id}/opening-stock-adjustment-requests/{request_id}/cancel` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 39 | `GET /product-categories` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 40 | `GET /units` | Master access: UNIT view | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 41 | `POST /units` | Master access: UNIT create | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 42 | `GET /units/{unit_id}` | Master access: UNIT view | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 43 | `PUT /units/{unit_id}` | Master access: UNIT edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 44 | `DELETE /units/{unit_id}` | Master access: UNIT delete | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 45 | `POST /units/{unit_id}/restore` | Master access: UNIT edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 46 | `POST /orders` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 47 | `GET /orders` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 48 | `GET /orders/{order_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 49 | `PUT /orders/{order_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 50 | `POST /orders/{order_id}/cancel` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 51 | `POST /sales` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 52 | `GET /sales` | Report access: SALES_REGISTER | By template (default yes) | No | B | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 53 | `GET /sales/{sale_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 54 | `PUT /sales/{sale_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 55 | `DELETE /sales/{sale_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 56 | `POST /purchases` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 57 | `GET /purchases` | Report access: PURCHASE_REGISTER | By template (default yes) | No | B | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 58 | `GET /purchases/{purchase_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 59 | `PUT /purchases/{purchase_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 60 | `DELETE /purchases/{purchase_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 61 | `GET /stock/current` | Report access: STOCK_SUMMARY | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 62 | `GET /stock/register` | Report access: STOCK_REGISTER | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 63 | `GET /stock/summary` | Report access: STOCK_SUMMARY | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 64 | `GET /stock/valued-register` | Report access: STOCK_VALUATION | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 65 | `GET /stock/valued-summary` | Report access: STOCK_VALUATION | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 66 | `GET /stock/product-monthly-summary` | Report access: STOCK_VALUATION | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 67 | `POST /production` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 68 | `GET /production` | Report access: PRODUCTION_REGISTER | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 69 | `GET /production/{production_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 70 | `PUT /production/{production_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 71 | `DELETE /production/{production_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 72 | `POST /receipts` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 73 | `GET /receipts` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 74 | `GET /receipts/{receipt_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 75 | `PUT /receipts/{receipt_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 76 | `DELETE /receipts/{receipt_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 77 | `POST /payments` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 78 | `GET /payments` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 79 | `GET /payments/{payment_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 80 | `PUT /payments/{payment_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 81 | `DELETE /payments/{payment_id}` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 82 | `GET /ledger/latest` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 83 | `GET /ledger` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 84 | `GET /outstanding` | Report access: OUTSTANDING | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 85 | `GET /pending-orders` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 86 | `GET /dashboard` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 87 | `GET /dashboard/cash-flow` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 88 | `POST /workers` | Master access: WORKER create | By template (default no) | No | D (deferred, O19) | Mobile only | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | — |
| 89 | `GET /workers` | Master access: WORKER view | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 90 | `GET /workers/{worker_id}` | Master access: WORKER view | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 91 | `PUT /workers/{worker_id}` | Master access: WORKER edit | By template (default no) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 92 | `POST /workers/{worker_id}/reset-workforce-password` | Master access: WORKER edit | By template (default no) | No | D (deferred, O19) | Mobile only | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | — |
| 93 | `PATCH /workers/{worker_id}/workforce-login-status` | Master access: WORKER edit | By template (default no) | No | D (deferred, O19) | Mobile only | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | — |
| 94 | `DELETE /workers/{worker_id}` | Master access: WORKER delete | By template (default no) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 95 | `POST /workers/{worker_id}/restore` | Master access: WORKER edit | By template (default no) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 96 | `POST /attendance` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 97 | `GET /attendance` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 98 | `GET /attendance/summary` | Report access: ATTENDANCE_REGISTER | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 99 | `GET /attendance/history` | Report access: ATTENDANCE_REGISTER | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 100 | `POST /salary-vouchers` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 101 | `GET /salary-vouchers` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 102 | `GET /salary-vouchers/preview` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 103 | `GET /salary-vouchers/last-processed` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 104 | `GET /salary-vouchers/settings` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 105 | `PUT /salary-vouchers/settings` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 106 | `GET /salary-vouchers/{salary_voucher_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 107 | `GET /worker-outstanding` | Report access: WORKER_OUTSTANDING | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 108 | `GET /worker-balances` | Report access: WORKER_OUTSTANDING | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 109 | `POST /worker-payments` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 110 | `POST /journals` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 111 | `GET /journals` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 112 | `GET /journals/{journal_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 113 | `PUT /journals/{journal_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 114 | `DELETE /journals/{journal_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 115 | `POST /contras` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 116 | `GET /contras` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 117 | `GET /contras/{contra_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 118 | `PUT /contras/{contra_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 119 | `DELETE /contras/{contra_id}` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 120 | `GET /ledger-accounts/cash-bank` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 121 | `GET /ledger-accounts/contra-eligible` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 122 | `GET /ledger-accounts/general-postable` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 123 | `GET /ledger-accounts/payroll-eligible` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 124 | `GET /ledger-accounts` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 125 | `POST /ledger-accounts` | Master access: LEDGER_ACCOUNT create | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 126 | `GET /ledger-accounts/master` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 127 | `GET /ledger-accounts/{ledger_account_id}` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 128 | `PUT /ledger-accounts/{ledger_account_id}` | Master access: LEDGER_ACCOUNT edit | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 129 | `DELETE /ledger-accounts/{ledger_account_id}` | Master access: LEDGER_ACCOUNT delete | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 130 | `PATCH /ledger-accounts/{ledger_account_id}/opening-balance-adjustment` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 131 | `POST /ledger-accounts/{ledger_account_id}/opening-balance-adjustment-requests` | Role: OWNER, ADMIN, MANAGER, ACCOUNTANT | No | No | C | Mobile and Web | OWNER, ADMIN, MANAGER, ACCOUNTANT | OWNER, ADMIN, MANAGER, ACCOUNTANT |
| 132 | `GET /ledger-accounts/{ledger_account_id}/opening-balance-adjustment-requests` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 133 | `POST /ledger-accounts/{ledger_account_id}/opening-balance-adjustment-requests/{request_id}/approve` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 134 | `POST /ledger-accounts/{ledger_account_id}/opening-balance-adjustment-requests/{request_id}/reject` | Role: OWNER | No | No | C | Mobile and Web | OWNER | OWNER |
| 135 | `POST /ledger-accounts/{ledger_account_id}/opening-balance-adjustment-requests/{request_id}/cancel` | Signed in only | Yes | No | C | Mobile and Web | All except WORKER | All five |
| 136 | `GET /reports/trial-balance` | Report access: TRIAL_BALANCE | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 137 | `GET /reports/profit-loss` | Report access: PROFIT_LOSS | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 138 | `GET /reports/balance-sheet` | Report access: BALANCE_SHEET | By template (default no) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 139 | `GET /reports/day-book` | Report access: DAY_BOOK | By template (default yes) | No | A | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 140 | `GET /reports/cash-flow` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 141 | `GET /account-groups` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 142 | `GET /day-close/status` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 143 | `POST /day-close` | Role: OWNER, ADMIN, MANAGER | No | No | B | Mobile and Web | OWNER, ADMIN, MANAGER | OWNER, ADMIN, MANAGER |
| 144 | `POST /day-close/reopen` | Role: OWNER, ADMIN | No | No | B | Mobile and Web | OWNER, ADMIN | OWNER, ADMIN |
| 145 | `POST /approval-requests` | Signed in only | Yes | No | B | Mobile and Web | All except WORKER | All five |
| 146 | `GET /approval-requests` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 147 | `POST /approval-requests/{request_id}/approve` | Role: OWNER, ADMIN | No | No | A | Mobile and Web | OWNER, ADMIN | OWNER, ADMIN |
| 148 | `POST /approval-requests/{request_id}/reject` | Role: OWNER, ADMIN | No | No | A | Mobile and Web | OWNER, ADMIN | OWNER, ADMIN |
| 149 | `GET /attendance-requests` | Master access: ATTENDANCE view | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 150 | `GET /attendance-requests/{request_id}` | Master access: ATTENDANCE view | By template (default yes) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default yes) |
| 151 | `POST /attendance-requests/{request_id}/approve` | Master access: ATTENDANCE edit | By template (default no) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 152 | `POST /attendance-requests/{request_id}/disapprove` | Master access: ATTENDANCE edit | By template (default no) | No | C | Mobile and Web | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) | OWNER, ADMIN; MANAGER, ACCOUNTANT, SUPERVISOR by template (default no) |
| 153 | `GET /permissions/me` | Signed in only | Yes | No | A | Mobile and Web | All except WORKER | All five |
| 154 | `GET /settings/permissions/{role}` | Role: OWNER, ADMIN | No | No | C | Mobile and Web | OWNER, ADMIN | OWNER, ADMIN |
| 155 | `PUT /settings/permissions/{role}` | Role: OWNER, ADMIN | No | No | C | Mobile and Web | OWNER, ADMIN | OWNER, ADMIN |
| 156 | `GET /api/v1/workforce/me/attendance` | Workforce entitlement + own worker profile | Yes, with a worker profile | Yes | Not used (Workforce app) | Mobile only | Any role with a worker profile (WORKER in practice); unchanged | — |
| 157 | `GET /api/v1/workforce/me/ledger` | Workforce entitlement + own worker profile | Yes, with a worker profile | Yes | Not used (Workforce app) | Mobile only | Any role with a worker profile (WORKER in practice); unchanged | — |
| 158 | `POST /api/v1/workforce/me/attendance-requests` | Workforce entitlement + own worker profile | Yes, with a worker profile | Yes | Not used (Workforce app) | Mobile only | Any role with a worker profile (WORKER in practice); unchanged | — |
| 159 | `GET /api/v1/workforce/me/attendance-requests` | Workforce entitlement + own worker profile | Yes, with a worker profile | Yes | Not used (Workforce app) | Mobile only | Any role with a worker profile (WORKER in practice); unchanged | — |
| 160 | `POST /platform-admin/auth/login` | none (public) | n/a | No | Console only | Public | — | — |
| 161 | `GET /platform-admin/auth/me` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 162 | `GET /platform-admin/organizations` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 163 | `GET /platform-admin/organizations/{organization_id}` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 164 | `GET /platform-admin/organizations/{organization_id}/users` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 165 | `PATCH /platform-admin/organizations/{organization_id}/status` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 166 | `POST /platform-admin/organizations` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 167 | `GET /platform-admin/staff` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 168 | `POST /platform-admin/staff` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 169 | `PATCH /platform-admin/staff/{platform_staff_id}/status` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 170 | `GET /platform-admin/audit-events` | Platform Staff token | No | No | Console only | Platform Staff token only | — | — |
| 171 | `GET /health` | none (public) | n/a | No | Not used | Public | — | — |
| 172 | `GET /health/db` | none (public) | n/a | No | Not used | Public | — | — |
