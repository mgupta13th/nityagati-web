import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { vi } from "vitest";
import type { Schemas } from "../api/client";
import { AppProviders } from "../app/AppProviders";
import { appRoutes } from "../app/AppRoutes";
import { SessionProvider, type Session } from "../session/session";
import { installFakeBackend, type FakeBackend } from "./fakeBackend";

// Synthetic test data only: no real person, organization, mobile number or ID.

export const TEST_TOKEN = "test-web-erp-token";

export const OWNER: Session = { id: "session-owner", token: TEST_TOKEN, user: { name: "Asha Rao", role: "OWNER" } };

const ALL_REPORTS = [
  "DAY_BOOK", "SALES_REGISTER", "PURCHASE_REGISTER", "PRODUCTION_REGISTER", "ATTENDANCE_REGISTER",
  "STOCK_SUMMARY", "STOCK_REGISTER", "OUTSTANDING", "WORKER_OUTSTANDING",
  "TRIAL_BALANCE", "PROFIT_LOSS", "BALANCE_SHEET", "STOCK_VALUATION",
];
const FULL = { can_view: true, can_create: true, can_edit: true, can_delete: true };
const VIEW_ONLY = { can_view: true, can_create: false, can_edit: false, can_delete: false };
const NONE = { can_view: false, can_create: false, can_edit: false, can_delete: false };

export const OWNER_PERMISSIONS: Schemas["EffectivePermissionsResponse"] = {
  role: "OWNER",
  resolved_template: "OWNER",
  is_owner_tier: true,
  master_access: { PARTY: FULL, PRODUCT: FULL, UNIT: FULL, LEDGER_ACCOUNT: FULL, WORKER: FULL },
  stock_access: { restricted_product_ids: [] },
  ledger_access: { restricted_ledger_account_ids: [] },
  report_access: Object.fromEntries(ALL_REPORTS.map((key) => [key, true])),
  transaction_control: { business_day_status: "OPEN", can_close_day: true, can_reopen_day: true, today_is_editable: true },
};

/** A manager whose template hides the financial reports and products. */
export const LIMITED_MANAGER_PERMISSIONS: Schemas["EffectivePermissionsResponse"] = {
  ...OWNER_PERMISSIONS,
  role: "MANAGER",
  resolved_template: "MANAGER",
  is_owner_tier: false,
  master_access: { PARTY: VIEW_ONLY, PRODUCT: NONE, UNIT: VIEW_ONLY, LEDGER_ACCOUNT: VIEW_ONLY },
  report_access: {
    ...Object.fromEntries(ALL_REPORTS.map((key) => [key, true])),
    TRIAL_BALANCE: false,
    PROFIT_LOSS: false,
    BALANCE_SHEET: false,
    STOCK_VALUATION: false,
  },
};

function organization(name: string): Schemas["OrganizationResponse"] {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name,
    address: null,
    email: null,
    mobile: null,
    gstin: null,
    pan: null,
    logo_url: null,
    signature_url: null,
    footer_text: null,
    terms_and_conditions: null,
    created_at: "2026-11-02T09:30:00",
    updated_at: "2026-11-02T09:30:00",
  };
}

export const TEST_ORGANIZATION = organization("Shakti Steels Test");
export const DEMO_ORGANIZATION = organization("Nityagati Demo");

interface RenderAppOptions {
  route?: string;
  /** null renders the app signed out. */
  session?: Session | null;
  permissions?: Schemas["EffectivePermissionsResponse"];
  organization?: Schemas["OrganizationResponse"];
  /** Adds or overrides fake routes before anything renders (later routes win). */
  backendRoutes?: (backend: FakeBackend) => void;
}

/** Renders the real routes and providers in a memory router, against the fake backend. */
export function renderApp({
  route = "/",
  session = OWNER,
  permissions = OWNER_PERMISSIONS,
  organization: org = TEST_ORGANIZATION,
  backendRoutes,
}: RenderAppOptions = {}) {
  const backend: FakeBackend = installFakeBackend()
    .on("GET", "/permissions/me", { status: 200, body: permissions })
    .on("GET", "/organization", { status: 200, body: org });
  backendRoutes?.(backend);
  const signOut = vi.fn();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0 }, mutations: { retry: false } },
  });
  const router = createMemoryRouter(appRoutes, { initialEntries: [route] });
  const user = userEvent.setup();
  const utils = render(
    <AppProviders queryClient={queryClient} testEnvironment>
      <SessionProvider value={{ session, signOut }}>
        <RouterProvider router={router} />
      </SessionProvider>
    </AppProviders>,
  );
  return { ...utils, user, backend, router, signOut, queryClient };
}
