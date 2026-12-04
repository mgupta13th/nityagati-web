import { Badge, Box, Button, Group, LoadingOverlay, Paper, Table, Text, Tooltip } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";
import { errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { DateText } from "../components/DateText";
import { confirmAction, notifySuccess } from "../components/feedback";
import { ListFooter, totalPagesFor } from "../components/ListFooter";
import { PageHeader } from "../components/PageHeader";
import { SearchForm } from "../components/SearchForm";
import { EmptyState, ErrorState, FormError, LoadingState } from "../components/states";
import { ActiveStatusBadge } from "../components/StatusBadge";
import { useListParams } from "../lib/useListParams";
import { useSetStaffStatus, useStaffList } from "./queries";
import type { StaffAccountSummary } from "./staffApi";

const PAGE_SIZE = 20;

export default function StaffListPage() {
  const { staff: currentStaff } = useAuth();
  const { page, search, setPage, setSearch } = useListParams();
  const query = useStaffList({ search: search || undefined, page, size: PAGE_SIZE });
  const statusMutation = useSetStaffStatus();
  const [actionError, setActionError] = useState<string | null>(null);

  const pendingId = statusMutation.isPending ? statusMutation.variables?.staffId : undefined;

  async function handleToggleStatus(account: StaffAccountSummary) {
    if (statusMutation.isPending) return;
    const nextActive = !account.is_active;

    if (!nextActive) {
      const confirmed = await confirmAction({
        title: `Deactivate ${account.name}?`,
        message:
          `${account.email} will no longer be able to sign in, and their current session (if any) stops ` +
          "working on their next request.",
        confirmLabel: "Deactivate",
        destructive: true,
      });
      if (!confirmed) return;
    }

    setActionError(null);
    try {
      const updated = await statusMutation.mutateAsync({ staffId: account.id, active: nextActive });
      notifySuccess(
        `${updated.email} is now ${updated.is_active ? "active" : "inactive"}.`,
        updated.is_active ? "Staff account activated" : "Staff account deactivated",
      );
    } catch (error) {
      setActionError(errorMessage(error, "Unable to update this account. Please try again."));
    }
  }

  let content;
  if (query.isPending) {
    content = <LoadingState label="Loading platform staff..." />;
  } else if (query.isError) {
    content = (
      <Box p="md">
        <ErrorState
          message={errorMessage(query.error, "Unable to load platform staff. Please try again.")}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      </Box>
    );
  } else if (query.data.items.length === 0) {
    const data = query.data;
    const beyondLastPage = data.total > 0 && page > totalPagesFor(data.total, PAGE_SIZE);
    content = beyondLastPage ? (
      <EmptyState
        title="This page is empty"
        action={
          <Button variant="default" size="xs" onClick={() => setPage(1)}>
            Go to the first page
          </Button>
        }
      />
    ) : (
      <EmptyState
        title={search ? "No matching staff accounts" : "No staff accounts"}
        description={search ? `Nothing matches “${search}”. Search looks at name and email.` : undefined}
        action={
          search ? (
            <Button variant="default" size="xs" onClick={() => setSearch("")}>
              Clear search
            </Button>
          ) : undefined
        }
      />
    );
  } else {
    const data = query.data;
    content = (
      <>
        <Box pos="relative">
          <LoadingOverlay visible={query.isPlaceholderData} overlayProps={{ blur: 1 }} loaderProps={{ size: "sm" }} />
          <Table.ScrollContainer minWidth={680}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Created</Table.Th>
                  <Table.Th aria-label="Actions" />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.items.map((account) => {
                  const isSelf = currentStaff?.id === account.id;
                  const isPending = pendingId === account.id;
                  const button = (
                    <Button
                      size="xs"
                      variant={account.is_active ? "subtle" : "light"}
                      color={account.is_active ? "red" : "green"}
                      disabled={isSelf || (statusMutation.isPending && !isPending)}
                      loading={isPending}
                      onClick={() => handleToggleStatus(account)}
                      aria-label={`${account.is_active ? "Deactivate" : "Activate"} ${account.email}`}
                    >
                      {account.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  );
                  return (
                    <Table.Tr key={account.id}>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Text size="sm" fw={500}>
                            {account.name}
                          </Text>
                          {isSelf && (
                            <Badge size="xs" color="navy">
                              You
                            </Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" style={{ overflowWrap: "anywhere" }}>
                          {account.email}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <ActiveStatusBadge active={account.is_active} />
                      </Table.Td>
                      <Table.Td>
                        <DateText value={account.created_at} />
                      </Table.Td>
                      <Table.Td ta="right">
                        {isSelf ? (
                          <Tooltip label="You cannot deactivate your own account">
                            <span>{button}</span>
                          </Tooltip>
                        ) : (
                          button
                        )}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Box>
        <ListFooter page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Platform Staff"
        description="Nityagati employees who can sign in to this Console. Every active account has full Console access."
        breadcrumbs={[{ label: "Overview", to: "/" }, { label: "Platform Staff" }]}
        actions={
          <Button component={Link} to="/staff/new" leftSection={<IconPlus size={16} />}>
            Create staff account
          </Button>
        }
      />
      {actionError && (
        <Box mb="md">
          <FormError message={actionError} />
        </Box>
      )}
      <Paper p={0}>
        <Group p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <SearchForm
            id="staff-search"
            label="Search platform staff"
            placeholder="Name or email"
            value={search}
            onSearch={setSearch}
          />
        </Group>
        {content}
      </Paper>
    </>
  );
}
