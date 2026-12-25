# Web ERP (future) — `apps/erp`

**Status: Planned. The foundation (sprints F1, F2 and F4) is committed locally, not pushed or deployed (2026-12-26).**
The approved plan is [development-plan.md](development-plan.md); local setup and the security headers are in
[development.md](development.md). Nothing in this document authorizes further implementation: each sprint needs its own
approval.

**Superseded in part (2026-12-25).** [ADR-0009](../decisions/0009-customer-web-erp-v1.md) and the
[development plan](development-plan.md) govern the Web ERP; where this page differs, they win. In particular:
- the Web ERP signs in through its own route, `POST /auth/erp-web/login` (ADR-0009 §6.4.3, decision P-2), not
  `POST /auth/login`;
- the "Prerequisites before any implementation" below are replaced by ADR-0009's gates (§14) and the plan. For
  example, the production CORS change is the last step of gate W1b, not a precondition for local development.

## What it is

A customer-facing web version of Factory Flow 360 for office and desktop use by an organization's own
members (Owner, Admin, Manager, Accountant, …). It complements the Android app and does not replace it.
Target host: `app.nityagati.com` ([ADR-0008](../decisions/0008-customer-app-hostname.md), superseding the
`erp.nityagati.com` named in the architecture). Source: *Nityagati Product & Application Architecture v1* §17 and
*Implementation & Transition Plan v1* §11–12 and Phase 4 (in `FactoryFlow360/docs/architecture/Nityagati/`).

## Boundaries (fixed)

- It is a separate app from the Management Console, with a separate hostname, deployment, login, token storage key
  and router ([ADR-0001](../decisions/0001-separate-apps-shared-backend.md)).
- It authenticates with the existing customer login (`POST /auth/login`, mobile + password) and customer JWT.
  It never uses Platform Staff tokens or routes.
- Its organization context comes from the token / live Membership only, never from a client-chosen ID. Organization
  switching follows the *Authentication & Session Model v1* when multi-membership exists.
- It uses the **same** ERP endpoints as the Android app. No web-only business logic. Any backend change must
  remain compatible with the Flutter app.
- Accounting and inventory invariants are enforced by the backend: every financial posting goes through
  `LedgerPostingService`, and stock is derived only from `StockTransaction` rows. The Web ERP displays and submits
  data. It never computes balances or stock of its own.
- Organization status enforcement already applies: a deactivated organization receives 403 on login and on every
  request ([security-and-audit.md](../management-console/security-and-audit.md#organization-status-enforcement)).

## Navigation and modules (indicative, not committed)

The likely order follows office-heavy work: dashboard and day book → sales/purchase entry and lists → receipts and
payments → ledgers and outstanding → stock reports → masters (parties, products) → reports. The final module
order is to be set in an approved roadmap.

## Prerequisites before any implementation

1. The Management Console is deployed and stable (its shared patterns get proven there first).
2. Frontend stack decisions are finalized ([ADR-0002](../decisions/0002-frontend-stack.md)), including the UI library.
3. OpenAPI client generation is evaluated ([ADR-0005](../decisions/0005-hand-written-api-client-until-openapi-generation.md)).
   The ERP surface is far larger than the Console's, so hand-mirroring it is not sustainable.
4. The backend CORS configuration includes `https://app.nityagati.com`.
5. A decision on 403 handling for deactivated organizations (the same question as for the mobile apps).

## Acceptance criteria for "Web ERP v1" (to be refined when planned)

- An Owner can sign in with existing credentials and see only their organization's data.
- Every transaction created on web is identical in backend effect to one created on Android.
- No regression in the Android app (verified with its existing test suite and a device check).
- No business rule exists only in web code.
