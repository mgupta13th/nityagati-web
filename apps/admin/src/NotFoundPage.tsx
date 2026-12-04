import { Button, Group, Paper } from "@mantine/core";
import { Link, useLocation } from "react-router";
import { PageHeader } from "./components/PageHeader";
import { EmptyState } from "./components/states";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <>
      <PageHeader title="Page not found" breadcrumbs={[{ label: "Overview", to: "/" }, { label: "Not found" }]} />
      <Paper>
        <EmptyState
          title="This page does not exist"
          description={`There is nothing at ${pathname}. Check the address, or use the navigation.`}
          action={
            <Group gap="xs">
              <Button component={Link} to="/" size="xs">
                Go to Overview
              </Button>
              <Button component={Link} to="/organizations" size="xs" variant="default">
                Organizations
              </Button>
            </Group>
          }
        />
      </Paper>
    </>
  );
}
