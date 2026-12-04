import { Button, Paper, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { IconHistory, IconPlayerPlay, IconPlayerStop, IconUsers } from "@tabler/icons-react";
import { Link, useParams } from "react-router";
import { errorMessage, isNotFoundError } from "../api/client";
import { CopyableText } from "../components/CopyableText";
import { DateText } from "../components/DateText";
import { DetailList } from "../components/DetailList";
import { confirmAction, notifySuccess } from "../components/feedback";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, FormError, LoadingState } from "../components/states";
import { ActiveStatusBadge } from "../components/StatusBadge";
import { useOrganization, useSetOrganizationStatus } from "./queries";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Paper p="lg">
      <Stack gap="md">
        <Title order={2} size="h5">
          {title}
        </Title>
        {children}
      </Stack>
    </Paper>
  );
}

export default function OrganizationDetailPage() {
  const { organizationId = "" } = useParams<{ organizationId: string }>();
  const query = useOrganization(organizationId);
  const statusMutation = useSetOrganizationStatus(organizationId);

  const baseCrumbs = [
    { label: "Overview", to: "/" },
    { label: "Organizations", to: "/organizations" },
  ];

  if (query.isPending) {
    return (
      <>
        <PageHeader title="Organization" breadcrumbs={[...baseCrumbs, { label: "Loading..." }]} />
        <LoadingState label="Loading organization..." />
      </>
    );
  }

  if (query.isError) {
    if (isNotFoundError(query.error)) {
      return (
        <>
          <PageHeader title="Organization not found" breadcrumbs={[...baseCrumbs, { label: "Not found" }]} />
          <Paper>
            <EmptyState
              title="Organization not found"
              description="It may have been deleted, or the link is incorrect."
              action={
                <Button component={Link} to="/organizations" variant="default" size="xs">
                  Back to organizations
                </Button>
              }
            />
          </Paper>
        </>
      );
    }
    return (
      <>
        <PageHeader title="Organization" breadcrumbs={[...baseCrumbs, { label: "Error" }]} />
        <ErrorState
          message={errorMessage(query.error, "Unable to load this organization. Please try again.")}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      </>
    );
  }

  const organization = query.data;
  const statusPending = statusMutation.isPending;

  async function handleToggleStatus() {
    if (statusPending) return;
    const nextActive = !organization.is_active;

    // Deactivation removes customer access, so it needs confirmation.
    // Activation restores access and does not (original behaviour).
    if (!nextActive) {
      const confirmed = await confirmAction({
        title: `Deactivate ${organization.name}?`,
        message:
          "Its users will not be able to sign in, and any of their current sessions stop working on their " +
          "next request. This can be reversed at any time.",
        confirmLabel: "Deactivate",
        destructive: true,
      });
      if (!confirmed) return;
    }

    statusMutation.reset();
    try {
      const updated = await statusMutation.mutateAsync(nextActive);
      notifySuccess(
        `${updated.name} is now ${updated.is_active ? "active" : "inactive"}.`,
        updated.is_active ? "Organization activated" : "Organization deactivated",
      );
    } catch {
      // Shown inline below via statusMutation.error.
    }
  }

  return (
    <>
      <PageHeader
        title={organization.name}
        badge={<ActiveStatusBadge active={organization.is_active} />}
        breadcrumbs={[...baseCrumbs, { label: organization.name }]}
        actions={
          <>
            <Button
              component={Link}
              to={`/organizations/${organization.id}/users`}
              variant="default"
              leftSection={<IconUsers size={16} />}
            >
              Users
            </Button>
            <Button
              component={Link}
              to={`/audit-events?organization_id=${organization.id}`}
              variant="default"
              leftSection={<IconHistory size={16} />}
            >
              Audit events
            </Button>
            <Button
              color={organization.is_active ? "red" : "green"}
              variant={organization.is_active ? "outline" : "filled"}
              leftSection={organization.is_active ? <IconPlayerStop size={16} /> : <IconPlayerPlay size={16} />}
              loading={statusPending}
              onClick={handleToggleStatus}
            >
              {organization.is_active ? "Deactivate" : "Activate"}
            </Button>
          </>
        }
      />

      <Stack gap="lg">
        {statusMutation.isError && (
          <FormError message={errorMessage(statusMutation.error, "Unable to update this organization. Please try again.")} />
        )}

        {!organization.is_active && (
          <Text size="sm" c="dimmed">
            This organization is inactive. Its users cannot sign in to Nityagati apps until it is activated.
          </Text>
        )}

        <Section title="Organization">
          <DetailList
            items={[
              { label: "Name", value: organization.name },
              { label: "Status", value: <ActiveStatusBadge active={organization.is_active} /> },
              { label: "Organization ID", value: <CopyableText value={organization.id} label="Copy organization ID" /> },
              { label: "Created", value: <DateText value={organization.created_at} format="datetime" /> },
            ]}
          />
        </Section>

        <Section title="Contact">
          <DetailList
            items={[
              { label: "Mobile", value: organization.mobile },
              { label: "Email", value: organization.email },
              { label: "Address", value: organization.address },
            ]}
          />
        </Section>

        {(organization.gstin || organization.pan) && (
          <Section title="Tax and registration">
            <DetailList
              items={[
                ...(organization.gstin ? [{ label: "GSTIN", value: organization.gstin }] : []),
                ...(organization.pan ? [{ label: "PAN", value: organization.pan }] : []),
              ]}
            />
          </Section>
        )}

        <Section title="Owner">
          {organization.owner ? (
            <DetailList
              items={[
                { label: "Name", value: organization.owner.name },
                { label: "Mobile", value: organization.owner.mobile },
                { label: "Email", value: organization.owner.email },
              ]}
            />
          ) : (
            <Text size="sm" c="dimmed">
              No owner is currently recorded for this organization.
            </Text>
          )}
        </Section>
      </Stack>
    </>
  );
}
