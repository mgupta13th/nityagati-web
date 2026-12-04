import { Box, Button, Group, LoadingOverlay, Paper, Table, Text } from "@mantine/core";
import { Link, useParams } from "react-router";
import { errorMessage, isNotFoundError } from "../api/client";
import { DateText } from "../components/DateText";
import { ListFooter, totalPagesFor } from "../components/ListFooter";
import { PageHeader } from "../components/PageHeader";
import { SearchForm } from "../components/SearchForm";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { MembershipStatusBadge } from "../components/StatusBadge";
import { useListParams } from "../lib/useListParams";
import { useOrganization, useOrganizationUsers } from "./queries";

const PAGE_SIZE = 20;

function humanizeRole(role: string): string {
  const lower = role.replace(/_/g, " ").toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export default function OrganizationUsersPage() {
  const { organizationId = "" } = useParams<{ organizationId: string }>();
  const { page, search, setPage, setSearch } = useListParams();

  // The organization's name is only for the title and breadcrumbs. If it
  // fails, the users request reports the same not-found or error state.
  const organizationQuery = useOrganization(organizationId);
  const organizationName = organizationQuery.data?.name ?? null;

  const query = useOrganizationUsers(organizationId, { search: search || undefined, page, size: PAGE_SIZE });
  const notFound = query.isError && isNotFoundError(query.error);

  const crumbs = [
    { label: "Overview", to: "/" },
    { label: "Organizations", to: "/organizations" },
    { label: organizationName ?? "Organization", to: `/organizations/${organizationId}` },
    { label: "Users" },
  ];

  let content;
  if (query.isPending) {
    content = <LoadingState label="Loading users..." />;
  } else if (notFound) {
    content = (
      <EmptyState
        title="Organization not found"
        description="It may have been deleted, or the link is incorrect."
        action={
          <Button component={Link} to="/organizations" variant="default" size="xs">
            Back to organizations
          </Button>
        }
      />
    );
  } else if (query.isError) {
    content = (
      <Box p="md">
        <ErrorState
          message={errorMessage(query.error, "Unable to load users. Please try again.")}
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
    ) : search ? (
      <EmptyState
        title="No matching users"
        description={`Nothing matches “${search}”. Search looks at name, mobile and email.`}
        action={
          <Button variant="default" size="xs" onClick={() => setSearch("")}>
            Clear search
          </Button>
        }
      />
    ) : (
      <EmptyState title="No users" description="This organization has no users yet." />
    );
  } else {
    const data = query.data;
    content = (
      <>
        <Box pos="relative">
          <LoadingOverlay visible={query.isPlaceholderData} overlayProps={{ blur: 1 }} loaderProps={{ size: "sm" }} />
          <Table.ScrollContainer minWidth={720}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>User</Table.Th>
                  <Table.Th>Mobile</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Role</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Created</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.items.map((user) => (
                  <Table.Tr key={user.id}>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {user.name}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{user.mobile}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" style={{ overflowWrap: "anywhere" }}>
                        {user.email ?? "—"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" title={user.role}>
                        {humanizeRole(user.role)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <MembershipStatusBadge status={user.status} />
                    </Table.Td>
                    <Table.Td>
                      <DateText value={user.created_at} />
                    </Table.Td>
                  </Table.Tr>
                ))}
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
        title={organizationName ? `Users — ${organizationName}` : "Users"}
        description="Read-only. User accounts are managed by the organization in its own apps."
        breadcrumbs={crumbs}
      />
      <Paper p={0}>
        {!notFound && (
          <Group p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
            <SearchForm
              id="user-search"
              label="Search users"
              placeholder="Name, mobile, or email"
              value={search}
              onSearch={setSearch}
            />
          </Group>
        )}
        {content}
      </Paper>
    </>
  );
}
