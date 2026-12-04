# Architecture decision records

Short records of significant decisions that affect this repository. Platform-wide decisions live in
`FactoryFlow360/docs/architecture/Nityagati/` and `FactoryFlow360/docs/decisions/decision_log.md`. The ADRs here
record how this repository applies them.

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-separate-apps-shared-backend.md) | Console and Web ERP are separate apps sharing one backend | Accepted. Its `erp.nityagati.com` hostname is superseded by ADR-0008 |
| [0002](0002-frontend-stack.md) | Frontend stack: React + Vite + TS, React Router, TanStack Query, RHF + Zod, MUI or Mantine | Accepted. UI library chosen in ADR-0007; adopted in `apps/admin` (M1) |
| [0003](0003-platform-staff-session-model.md) | Platform Staff session: short-lived bearer token in `sessionStorage` | Accepted (implemented) |
| [0004](0004-no-provisioning-secrets-in-browser.md) | No provisioning or admin secrets in browser code | Accepted (implemented) |
| [0005](0005-hand-written-api-client-until-openapi-generation.md) | Hand-written API client until OpenAPI generation is adopted | Accepted (interim) |
| [0006](0006-independent-app-installs.md) | Each app installs independently; no root npm workspace | Accepted |
| [0007](0007-mantine-ui-library.md) | Mantine 9 as the UI library; ADR-0002 stack adopted in the Console | Accepted |
| [0008](0008-customer-app-hostname.md) | Customer application hostname is `app.nityagati.com`, superseding `erp.nityagati.com` | Accepted (2026-12-04) |

New ADR: copy the format of an existing one, use the next number, and add a row here. Supersede an ADR
instead of editing its decision.
