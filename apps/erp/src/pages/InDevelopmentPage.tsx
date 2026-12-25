import { Badge, Paper } from "@mantine/core";
import { PageHeader } from "../components/PageHeader";
import { EmptyState } from "../components/states";
import type { NavItem } from "../layouts/navigation";

// The page behind every menu entry until its sprint builds it (ADR-0009 §13.6:
// unfinished areas are labelled "In development"). It loads no data.
export function InDevelopmentPage({ item }: { item: NavItem }) {
  return (
    <>
      <PageHeader
        title={item.label}
        description={item.description}
        badge={<Badge color="gray">In development</Badge>}
      />
      <Paper>
        <EmptyState
          title="This page is in development"
          description={`It is planned for Wave ${item.wave} of the Web ERP. Use the Android app for this task until then.`}
        />
      </Paper>
    </>
  );
}
