import { Badge } from "@mantine/core";

export function ActiveStatusBadge({ active }: { active: boolean }) {
  return <Badge color={active ? "green" : "gray"}>{active ? "Active" : "Inactive"}</Badge>;
}

const MEMBERSHIP_COLORS: Record<string, string> = {
  ACTIVE: "green",
  SUSPENDED: "yellow",
  REMOVED: "red",
  INACTIVE: "gray",
};

function humanize(value: string): string {
  const lower = value.replace(/_/g, " ").toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** Membership.status as returned by the backend; unknown values are shown as-is. */
export function MembershipStatusBadge({ status }: { status: string }) {
  const color = MEMBERSHIP_COLORS[status.toUpperCase()] ?? "gray";
  return (
    <Badge color={color} title={status}>
      {humanize(status)}
    </Badge>
  );
}
