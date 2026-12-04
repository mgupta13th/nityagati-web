# ADR-0008 — The customer application's hostname is `app.nityagati.com`

- **Status:** Accepted (2026-12-04, project owner decision).
- **Supersedes:** the `erp.nityagati.com` hostname, and only that hostname, in:
  - *Nityagati Product & Application Architecture v1* §27 (Deployment Architecture), §28 (Domain Structure) and
    §38 (Final Architectural Decisions row "Recommended domains are …"), in the FactoryFlow360 repository;
  - *Nityagati API & Application Integration Architecture v1* §35 (CORS target domains), same repository;
  - [ADR-0001](0001-separate-apps-shared-backend.md) (Decision, first bullet).
- **Platform record:** FactoryFlow360 `docs/decisions/decision_log.md`, entry "Nityagati Customer Application
  Hostname — `app.nityagati.com` Supersedes `erp.nityagati.com`".

## Context

The locked *Product & Application Architecture v1* (FactoryFlow360 commit `a46e71e`, 2026-08-08) named the
customer-facing web application's host `erp.nityagati.com`. ADR-0001 and this repository's documentation
repeated it.

The customer-facing application has not been deployed under this hostname:
- `apps/erp/` does not exist;
- no deployment of it has been planned or approved.

Whether production has any DNS record or CORS entry for `erp.nityagati.com` has not been checked. No document in
either repository says one was created.

## Decision

| Hostname | Purpose |
|---|---|
| `nityagati.com` | Public website (`apps/website`) |
| `app.nityagati.com` | Customer-facing business application, the Web ERP (`apps/erp`) |
| `admin.nityagati.com` | Internal Nityagati Management Console (`apps/admin`) |
| `api.nityagati.com` | Shared backend API |

- The customer application's hostname is **`app.nityagati.com`**, replacing `erp.nityagati.com`.
- Reason: the customer application may grow beyond traditional ERP functions. `app.` gives it a broader product
  identity than `erp.`.
- **Superseded, not rewritten.** The locked documents and ADR-0001 keep their original text as the record of what
  was decided then. For the customer application's hostname, this ADR and the FactoryFlow360 decision log entry
  are authoritative.

## What does not change

- The customer application is still a separate frontend (`apps/erp`) with its own:
  - deployment;
  - login and authentication boundary: the customer JWT, never Platform Staff tokens or routes;
  - token storage key.

  It uses the existing shared backend at `api.nityagati.com` ([ADR-0001](0001-separate-apps-shared-backend.md)).
- The Management Console and the customer application stay **separate applications**. They are not merged.
  `admin.nityagati.com` is unchanged.
- Internal names stay as they are: the `apps/erp/` directory, `docs/web-erp/` and the term "Web ERP". Internal
  identifiers may differ from customer-facing names (*Product & Application Architecture v1* §21).
- Every other locked decision stands. That includes the three-application structure, the shared backend and the
  rule against a Workforce subdomain until a Workforce web application exists.
- This ADR does not decide whether other products will ever be served from `app.nityagati.com`. That would be a
  separate decision.

## Consequences

- When the customer application is deployed:
  - production CORS must list `https://app.nityagati.com`, not `erp.`;
  - its custom domain, Content-Security-Policy and hosting configuration use `app.nityagati.com`.
- New documentation uses `app.nityagati.com`. Remaining mentions of `erp.nityagati.com` exist only in historical
  records: the locked FactoryFlow360 documents, ADR-0001's decision text and Git history.
- No DNS, Cloudflare, CORS, backend or application code changes were made with this decision.
