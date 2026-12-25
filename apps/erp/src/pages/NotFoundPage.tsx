import { Button, Paper } from "@mantine/core";
import { Link, useLocation } from "react-router";
import { PageHeader } from "../components/PageHeader";
import { EmptyState } from "../components/states";

export function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <>
      <PageHeader title="Page not found" breadcrumbs={[{ label: "Dashboard", to: "/" }, { label: "Not found" }]} />
      <Paper>
        <EmptyState
          title="This page does not exist"
          description={`There is nothing at ${pathname}. Check the address, or use the menu.`}
          action={
            <Button component={Link} to="/" size="xs">
              Go to the dashboard
            </Button>
          }
        />
      </Paper>
    </>
  );
}
