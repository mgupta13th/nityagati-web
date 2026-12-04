import { Anchor, Box, Button, Group, Paper, SimpleGrid, Skeleton, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import {
  IconArrowRight,
  IconBuilding,
  IconHistory,
  IconPlus,
  IconUserPlus,
  IconUserShield,
  type Icon,
} from "@tabler/icons-react";
import type { UseQueryResult } from "@tanstack/react-query";
import { Link } from "react-router";
import { errorMessage } from "../api/client";
import { AuditEventsTable } from "../audit/AuditEventsTable";
import { useAuditEvents } from "../audit/queries";
import { useAuth } from "../auth/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { useOrganizationsList } from "../organizations/queries";
import { useStaffList } from "../staff/queries";

// Every number here comes from an existing list endpoint's `total`
// (requested with size=1). No statistic is derived or estimated: the
// backend offers no active/inactive counts, so none are shown.

interface StatCardProps {
  label: string;
  icon: Icon;
  to: string;
  linkLabel: string;
  query: UseQueryResult<{ total: number }>;
}

function StatCard({ label, icon: StatIcon, to, linkLabel, query }: StatCardProps) {
  return (
    <Paper p="lg">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Stack gap={4}>
          <Text size="sm" c="dimmed" fw={500}>
            {label}
          </Text>
          {query.isPending ? (
            <Skeleton h={34} w={64} aria-label={`Loading ${label}`} />
          ) : query.isError ? (
            <Text size="sm" c="red" role="alert">
              {errorMessage(query.error, "Unavailable")}
            </Text>
          ) : (
            <Text fz={30} fw={600} lh={1.15} data-testid={`stat-${label}`}>
              {query.data.total.toLocaleString("en-IN")}
            </Text>
          )}
        </Stack>
        <ThemeIcon variant="light" size={38} radius="md">
          <StatIcon size={20} stroke={1.6} />
        </ThemeIcon>
      </Group>
      <Group justify="space-between" mt="md">
        <Anchor component={Link} to={to} size="sm" fw={500}>
          <Group gap={4} wrap="nowrap">
            {linkLabel} <IconArrowRight size={14} />
          </Group>
        </Anchor>
        {query.isError && (
          <Button size="compact-xs" variant="subtle" onClick={() => void query.refetch()}>
            Retry
          </Button>
        )}
      </Group>
    </Paper>
  );
}

function QuickAction({ to, icon: ActionIconComponent, label, description }: { to: string; icon: Icon; label: string; description: string }) {
  return (
    <Paper component={Link} to={to} p="md" style={{ textDecoration: "none", color: "inherit" }}>
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon variant="light" size={34} radius="md">
          <ActionIconComponent size={18} stroke={1.6} />
        </ThemeIcon>
        <Box style={{ minWidth: 0 }}>
          <Text size="sm" fw={500}>
            {label}
          </Text>
          <Text size="xs" c="dimmed">
            {description}
          </Text>
        </Box>
      </Group>
    </Paper>
  );
}

export default function OverviewPage() {
  const { staff } = useAuth();
  const organizations = useOrganizationsList({ page: 1, size: 1 });
  const platformStaff = useStaffList({ page: 1, size: 1 });
  const recentEvents = useAuditEvents({ page: 1, size: 5 });

  let activity;
  if (recentEvents.isPending) {
    activity = <LoadingState label="Loading recent activity..." />;
  } else if (recentEvents.isError) {
    activity = (
      <Box p="md">
        <ErrorState
          message={errorMessage(recentEvents.error, "Unable to load recent activity. Please try again.")}
          onRetry={() => void recentEvents.refetch()}
          retrying={recentEvents.isFetching}
        />
      </Box>
    );
  } else if (recentEvents.data.items.length === 0) {
    activity = (
      <EmptyState
        title="No activity yet"
        description="Creating organizations or staff accounts, and changing their status, is recorded here."
      />
    );
  } else {
    activity = <AuditEventsTable events={recentEvents.data.items} compact />;
  }

  return (
    <>
      <PageHeader
        title="Overview"
        description={staff ? `Signed in as ${staff.name}.` : undefined}
        actions={
          <Button component={Link} to="/organizations/new" leftSection={<IconPlus size={16} />}>
            Create organization
          </Button>
        }
      />

      <Stack gap="lg">
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <StatCard
            label="Organizations"
            icon={IconBuilding}
            to="/organizations"
            linkLabel="Manage organizations"
            query={organizations}
          />
          <StatCard
            label="Platform Staff"
            icon={IconUserShield}
            to="/staff"
            linkLabel="Manage staff accounts"
            query={platformStaff}
          />
        </SimpleGrid>

        <div>
          <Title order={2} size="h5" mb="sm">
            Quick actions
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <QuickAction
              to="/organizations/new"
              icon={IconBuilding}
              label="Create organization"
              description="Provision a customer and its owner"
            />
            <QuickAction
              to="/staff/new"
              icon={IconUserPlus}
              label="Create staff account"
              description="Give an employee Console access"
            />
            <QuickAction
              to="/audit-events"
              icon={IconHistory}
              label="Review audit logs"
              description="See who changed what, and when"
            />
          </SimpleGrid>
        </div>

        <Paper p={0}>
          <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
            <Title order={2} size="h5">
              Recent activity
            </Title>
            <Anchor component={Link} to="/audit-events" size="sm">
              <Group gap={4}>
                View all audit logs <IconArrowRight size={14} />
              </Group>
            </Anchor>
          </Group>
          {activity}
        </Paper>
      </Stack>
    </>
  );
}
