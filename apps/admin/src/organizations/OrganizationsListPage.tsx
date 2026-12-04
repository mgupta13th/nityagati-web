import { Anchor, Box, Button, Group, LoadingOverlay, Paper, Table, Text } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { Link } from "react-router";
import { errorMessage } from "../api/client";
import { DateText } from "../components/DateText";
import { ListFooter, totalPagesFor } from "../components/ListFooter";
import { PageHeader } from "../components/PageHeader";
import { SearchForm } from "../components/SearchForm";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { ActiveStatusBadge } from "../components/StatusBadge";
import { useListParams } from "../lib/useListParams";
import { useOrganizationsList } from "./queries";

const PAGE_SIZE = 20;

export default function OrganizationsListPage() {
  const { page, search, setPage, setSearch } = useListParams();
  const query = useOrganizationsList({ search: search || undefined, page, size: PAGE_SIZE });

  let content;
  if (query.isPending) {
    content = <LoadingState label="Loading organizations..." />;
  } else if (query.isError) {
    content = (
      <Box p="md">
        <ErrorState
          message={errorMessage(query.error, "Unable to load organizations. Please try again.")}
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
        title="No matching organizations"
        description={`Nothing matches “${search}”. Search looks at organization name, mobile and email.`}
        action={
          <Button variant="default" size="xs" onClick={() => setSearch("")}>
            Clear search
          </Button>
        }
      />
    ) : (
      <EmptyState
        title="No organizations yet"
        description="Create the first customer organization to get started."
        action={
          <Button component={Link} to="/organizations/new" size="xs" leftSection={<IconPlus size={14} />}>
            Create organization
          </Button>
        }
      />
    );
  } else {
    const data = query.data;
    content = (
      <>
        <Box pos="relative">
          <LoadingOverlay visible={query.isPlaceholderData} overlayProps={{ blur: 1 }} loaderProps={{ size: "sm" }} />
          <Table.ScrollContainer minWidth={760}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Organization</Table.Th>
                  <Table.Th>Mobile</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Created</Table.Th>
                  <Table.Th aria-label="Actions" />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.items.map((organization) => (
                  <Table.Tr key={organization.id}>
                    <Table.Td>
                      <Anchor component={Link} to={`/organizations/${organization.id}`} fw={500} size="sm">
                        {organization.name}
                      </Anchor>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{organization.mobile ?? "—"}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" style={{ overflowWrap: "anywhere" }}>
                        {organization.email ?? "—"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <ActiveStatusBadge active={organization.is_active} />
                    </Table.Td>
                    <Table.Td>
                      <DateText value={organization.created_at} />
                    </Table.Td>
                    <Table.Td ta="right">
                      <Button
                        component={Link}
                        to={`/organizations/${organization.id}`}
                        variant="subtle"
                        size="xs"
                        aria-label={`View ${organization.name}`}
                      >
                        View
                      </Button>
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
        title="Organizations"
        description="Customer organizations on the Nityagati platform."
        breadcrumbs={[{ label: "Overview", to: "/" }, { label: "Organizations" }]}
        actions={
          <Button component={Link} to="/organizations/new" leftSection={<IconPlus size={16} />}>
            Create organization
          </Button>
        }
      />
      <Paper p={0}>
        <Group p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <SearchForm
            id="org-search"
            label="Search organizations"
            placeholder="Name, mobile, or email"
            value={search}
            onSearch={setSearch}
          />
        </Group>
        {content}
      </Paper>
    </>
  );
}
