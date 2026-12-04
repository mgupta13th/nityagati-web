import {
  IconBuilding,
  IconHistory,
  IconLayoutDashboard,
  IconUserCircle,
  IconUserShield,
  type Icon,
} from "@tabler/icons-react";

export interface NavItem {
  label: string;
  to: string;
  icon: Icon;
  /** Only the exact path counts as active (used for "/"). */
  exact?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", to: "/", icon: IconLayoutDashboard, exact: true },
  { label: "Organizations", to: "/organizations", icon: IconBuilding },
  { label: "Platform Staff", to: "/staff", icon: IconUserShield },
  { label: "Audit Logs", to: "/audit-events", icon: IconHistory },
];

export const ACCOUNT_NAV_ITEM: NavItem = { label: "My Account", to: "/account", icon: IconUserCircle };

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.exact) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
