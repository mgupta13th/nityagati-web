# ADR-0007 — Mantine is the Console's UI library; ADR-0002 stack adopted in `apps/admin`

- **Status:** Accepted (2026-12-04). Completes the open choice in [ADR-0002](0002-frontend-stack.md).
- **Implemented:** Management Console task M1 (uncommitted at the time of writing, see [status](../project/status.md)).

## Context

ADR-0002 fixed the frontend stack (React, Vite, TypeScript, React Router, TanStack Query, React Hook Form +
Zod) but left the component library open between MUI and Mantine. Until M1 the Console used unstyled HTML,
`useEffect` data loading and controlled inputs.

## Decision

- **Mantine 9** is the component library for `apps/admin`, and the default for `apps/erp` when it starts.
  `@mantine/core`, `@mantine/hooks`, `@mantine/notifications` and `@mantine/modals` are pinned to the same exact
  version (9.8.3). Their peer dependencies require exact-version agreement.
- **Icons:** `@tabler/icons-react` (Mantine's documented set), with named imports so unused icons are not bundled.
- **Theme:** light only (`forceColorScheme="light"`), brand navy `#0B1E3D` as the primary colour (shade 7 of a
  custom 10-shade palette), system font stack, `md` radius. Tokens live in `apps/admin/src/app/theme.ts`.
- **No PostCSS preset:** `postcss-preset-mantine` provides mixins for CSS modules. The Console writes no CSS
  modules, so it is not installed. Add it only when a CSS module needs Mantine mixins.
- **Server state:** TanStack Query 5 wraps the existing hand-written API functions (`*Api.ts`, unchanged), one
  `queries.ts` per feature. Reads retry only on network failures and 5xx; writes never retry automatically.
- **Forms:** React Hook Form with Zod schemas (`src/lib/validation.ts`) that mirror the backend validators and are
  never stricter than them. Backend 422 messages are mapped onto the matching fields.
- **Tests:** Vitest 5 + Testing Library with jsdom 29 (the newest jsdom that supports Node 22.13+; jsdom 30+
  requires Node 22.22). Tests render the real routes against an in-memory fake of the backend's HTTP API.
- `@mantine/form` is **not** used, because ADR-0002 chose React Hook Form + Zod.

## Consequences

- One consistent component vocabulary (AppShell, Table, Badge, Modal, Notifications) for every Console page and
  the future ERP.
- The production bundle grows: about 877 kB JS (about 266 kB gzipped) and 255 kB CSS (37 kB gzipped). Most of it
  is shared vendor code (Mantine, React, React Router's data router, TanStack Query, Zod). The data router
  (`createBrowserRouter`, needed for `useBlocker`) accounts for about 54 kB of it. Vite prints its advisory chunk-size warning. That
  is accepted for an internal tool. Route-level code splitting would not get the shared code under the
  threshold.
- Upgrading Mantine means upgrading all four `@mantine/*` packages together and re-running the test suite.
