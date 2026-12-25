import {
  IconBook2,
  IconBuildingStore,
  IconCalendarCheck,
  IconCash,
  IconChecklist,
  IconFileInvoice,
  IconKey,
  IconLayoutDashboard,
  IconPackage,
  IconReceipt,
  IconReportAnalytics,
  IconRuler2,
  IconScale,
  IconShoppingCart,
  IconUsers,
  IconWallet,
  type Icon,
} from "@tabler/icons-react";
import type { Schemas } from "../api/client";

export type EffectivePermissions = Schemas["EffectivePermissionsResponse"];

export interface NavItem {
  label: string;
  to: string;
  icon: Icon;
  /** The Web ERP wave the page belongs to (ADR-0009 §4.3). */
  wave: "A" | "B";
  /** One line shown on the page until it is built. */
  description: string;
  /**
   * Whether the menu shows the item. Presentation only: it mirrors the
   * backend guard named in the comment, and the backend still refuses what
   * the user may not do. Absent means every signed-in Web ERP role.
   */
  visible?: (permissions: EffectivePermissions) => boolean;
  /** Only the exact path counts as active (used for "/"). */
  exact?: boolean;
}

export interface NavSection {
  title: string | null;
  items: NavItem[];
}

// OWNER and ADMIN bypass is already applied by GET /permissions/me.
const report = (key: string) => (p: EffectivePermissions) => p.report_access[key] === true;
const masterView = (type: string) => (p: EffectivePermissions) => p.master_access[type]?.can_view === true;

export const NAV_SECTIONS: NavSection[] = [
  {
    title: null,
    items: [
      // GET /dashboard: any signed-in role.
      { label: "Dashboard", to: "/", icon: IconLayoutDashboard, wave: "A", exact: true, description: "Today's position: cash and bank, receivables, payables and pending orders." },
    ],
  },
  {
    title: "Books",
    items: [
      // require_report_access("DAY_BOOK")
      { label: "Day book", to: "/books/day-book", icon: IconBook2, wave: "A", visible: report("DAY_BOOK"), description: "Every voucher for a range of days." },
      // GET /ledger: any signed-in role (ledger visibility applied by the backend)
      { label: "Ledger", to: "/books/ledger", icon: IconBook2, wave: "A", description: "The statement of one ledger account, with a print view." },
      // require_report_access("TRIAL_BALANCE")
      { label: "Trial balance", to: "/books/trial-balance", icon: IconScale, wave: "A", visible: report("TRIAL_BALANCE"), description: "Debit and credit balances of every account." },
      // require_report_access("PROFIT_LOSS")
      { label: "Profit and loss", to: "/books/profit-loss", icon: IconReportAnalytics, wave: "A", visible: report("PROFIT_LOSS"), description: "Income and expenses for a period." },
      // require_report_access("BALANCE_SHEET")
      { label: "Balance sheet", to: "/books/balance-sheet", icon: IconReportAnalytics, wave: "A", visible: report("BALANCE_SHEET"), description: "Assets and liabilities on a date." },
      // GET /reports/cash-flow: any signed-in role
      { label: "Cash flow", to: "/books/cash-flow", icon: IconCash, wave: "A", description: "Money in and out of cash and bank for a period." },
    ],
  },
  {
    title: "Reports",
    items: [
      // require_report_access("OUTSTANDING")
      { label: "Outstanding", to: "/reports/outstanding", icon: IconWallet, wave: "A", visible: report("OUTSTANDING"), description: "What customers owe and what is owed to suppliers." },
      // require_report_access("STOCK_SUMMARY")
      { label: "Stock summary", to: "/reports/stock-summary", icon: IconPackage, wave: "A", visible: report("STOCK_SUMMARY"), description: "Current stock by product, and monthly movement." },
      // require_report_access("STOCK_REGISTER")
      { label: "Stock register", to: "/reports/stock-register", icon: IconPackage, wave: "A", visible: report("STOCK_REGISTER"), description: "Every stock movement of a product." },
      // require_report_access("STOCK_VALUATION")
      { label: "Stock valuation", to: "/reports/stock-valuation", icon: IconPackage, wave: "A", visible: report("STOCK_VALUATION"), description: "The value of stock, by product and movement." },
    ],
  },
  {
    title: "Masters",
    items: [
      // require_master_access("PARTY", "view")
      { label: "Parties", to: "/masters/parties", icon: IconUsers, wave: "A", visible: masterView("PARTY"), description: "Customers, suppliers and transporters." },
      // require_master_access("PRODUCT", "view")
      { label: "Products", to: "/masters/products", icon: IconBuildingStore, wave: "A", visible: masterView("PRODUCT"), description: "Products and their categories." },
      // require_master_access("UNIT", "view")
      { label: "Units", to: "/masters/units", icon: IconRuler2, wave: "A", visible: masterView("UNIT"), description: "Units of measure." },
      // GET /ledger-accounts: any signed-in role
      { label: "Ledger accounts", to: "/masters/ledger-accounts", icon: IconBook2, wave: "A", description: "The chart of accounts." },
    ],
  },
  {
    title: "Transactions",
    items: [
      // Wave B: the essential transactions (O3 recommendation), after BE-3 to BE-6.
      { label: "Sales", to: "/sales", icon: IconFileInvoice, wave: "B", description: "Sales vouchers with their invoices." },
      { label: "Purchases", to: "/purchases", icon: IconShoppingCart, wave: "B", description: "Purchase vouchers." },
      { label: "Receipts", to: "/receipts", icon: IconReceipt, wave: "B", description: "Money received." },
      { label: "Payments", to: "/payments", icon: IconCash, wave: "B", description: "Money paid." },
      { label: "Day close", to: "/day-close", icon: IconCalendarCheck, wave: "B", description: "Close and reopen the business day." },
    ],
  },
  {
    title: "Organization",
    items: [
      // GET /approval-requests: any signed-in role; approving needs OWNER or ADMIN (backend).
      { label: "Approvals", to: "/approvals", icon: IconChecklist, wave: "A", description: "Requests waiting for approval." },
      // GET /organization: any signed-in role; editing needs OWNER (backend).
      { label: "Organization profile", to: "/organization", icon: IconBuildingStore, wave: "A", description: "Name, address and document details." },
    ],
  },
];

export const ACCOUNT_ITEMS: NavItem[] = [
  // PATCH /users/{user_id}/password: own password, current password required.
  { label: "Change password", to: "/account/password", icon: IconKey, wave: "A", description: "Change your own password." },
];

/** Every page with its own URL. */
export const ALL_NAV_ITEMS: NavItem[] = [...NAV_SECTIONS.flatMap((section) => section.items), ...ACCOUNT_ITEMS];

/** The sections as this user should see them; empty sections are dropped. */
export function visibleSections(permissions: EffectivePermissions): NavSection[] {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.visible || item.visible(permissions)),
  })).filter((section) => section.items.length > 0);
}

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.exact) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
