import { Box, Button, Group, LoadingOverlay, Paper, Select, SimpleGrid, TextInput } from "@mantine/core";
import { IconFilter, IconX } from "@tabler/icons-react";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { errorMessage } from "../api/client";
import { ListFooter, totalPagesFor } from "../components/ListFooter";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { UUID_PATTERN } from "../lib/validation";
import { AuditEventsTable } from "./AuditEventsTable";
import { eventTypeLabel, KNOWN_EVENT_TYPES } from "./eventFormat";
import { useAuditEvents } from "./queries";

const PAGE_SIZE = 20;

interface Filters {
  eventType: string;
  actorEmail: string;
  organizationId: string;
}

// Filters are kept in the URL so a filtered view can be linked to (the
// Organization page links here with ?organization_id=) and survives reloads.
function readFilters(params: URLSearchParams): Filters {
  return {
    eventType: params.get("event_type") ?? "",
    actorEmail: params.get("actor_email") ?? "",
    organizationId: params.get("organization_id") ?? "",
  };
}

function readPage(params: URLSearchParams): number {
  const page = Number(params.get("page"));
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export default function AuditEventsPage() {
  const [params, setParams] = useSearchParams();
  const applied = readFilters(params);
  const page = readPage(params);
  const organizationIdValid = applied.organizationId === "" || UUID_PATTERN.test(applied.organizationId);

  const [draft, setDraft] = useState<Filters>(applied);
  const [draftError, setDraftError] = useState<string | null>(null);

  // Keep the form in step with the URL (back/forward, links).
  const paramsKey = params.toString();
  useEffect(() => {
    setDraft(readFilters(new URLSearchParams(paramsKey)));
    setDraftError(null);
  }, [paramsKey]);

  const query = useAuditEvents({
    eventType: applied.eventType || undefined,
    actorEmail: applied.actorEmail || undefined,
    // An invalid ID would only produce a 422: it is rejected in the form
    // instead, and never sent.
    organizationId: applied.organizationId || undefined,
    page,
    size: PAGE_SIZE,
  }, { enabled: organizationIdValid });

  function writeParams(filters: Filters, nextPage: number) {
    const next = new URLSearchParams();
    if (filters.eventType) next.set("event_type", filters.eventType);
    if (filters.actorEmail) next.set("actor_email", filters.actorEmail);
    if (filters.organizationId) next.set("organization_id", filters.organizationId);
    if (nextPage > 1) next.set("page", String(nextPage));
    setParams(next);
  }

  function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filters: Filters = {
      eventType: draft.eventType.trim(),
      actorEmail: draft.actorEmail.trim(),
      organizationId: draft.organizationId.trim(),
    };
    if (filters.organizationId && !UUID_PATTERN.test(filters.organizationId)) {
      setDraftError("Enter a complete organization ID, for example 3f2b8c1e-…. Copy it from the organization's page.");
      return;
    }
    setDraftError(null);
    writeParams(filters, 1);
  }

  function handleReset() {
    setDraft({ eventType: "", actorEmail: "", organizationId: "" });
    setDraftError(null);
    setParams(new URLSearchParams());
  }

  const hasFilters = Boolean(applied.eventType || applied.actorEmail || applied.organizationId);

  const eventTypeOptions = Object.keys(KNOWN_EVENT_TYPES).map((value) => ({ value, label: eventTypeLabel(value) }));
  if (draft.eventType && !KNOWN_EVENT_TYPES[draft.eventType]) {
    eventTypeOptions.push({ value: draft.eventType, label: draft.eventType });
  }

  let content;
  if (!organizationIdValid) {
    content = (
      <Box p="md">
        <ErrorState
          title="Invalid organization ID"
          message="The organization ID in this link is not complete. Correct it in the filter above."
        />
      </Box>
    );
  } else if (query.isPending) {
    content = <LoadingState label="Loading audit events..." />;
  } else if (query.isError) {
    content = (
      <Box p="md">
        <ErrorState
          message={errorMessage(query.error, "Unable to load audit events. Please try again.")}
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
          <Button variant="default" size="xs" onClick={() => writeParams(applied, 1)}>
            Go to the first page
          </Button>
        }
      />
    ) : (
      <EmptyState
        title={hasFilters ? "No events match these filters" : "No audit events yet"}
        description={
          hasFilters
            ? "Try removing a filter. Actor email must match the whole address (not case-sensitive)."
            : "Privileged Console actions, such as creating organizations or changing their status, appear here."
        }
        action={
          hasFilters ? (
            <Button variant="default" size="xs" onClick={handleReset}>
              Clear filters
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
          <AuditEventsTable events={data.items} />
        </Box>
        <ListFooter page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={(next) => writeParams(applied, next)} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Privileged actions taken in the Console, newest first. Records are read-only."
        breadcrumbs={[{ label: "Overview", to: "/" }, { label: "Audit Logs" }]}
      />
      <Paper p={0}>
        <form onSubmit={handleApply} aria-label="Filter audit events">
          <Box p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
              <Select
                id="audit-event-type"
                label="Event type"
                placeholder="All events"
                data={eventTypeOptions}
                value={draft.eventType || null}
                onChange={(value) => setDraft((current) => ({ ...current, eventType: value ?? "" }))}
                clearable
                comboboxProps={{ withinPortal: true }}
              />
              <TextInput
                id="audit-actor"
                label="Actor email"
                placeholder="staff@nityagati.com"
                value={draft.actorEmail}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setDraft((current) => ({ ...current, actorEmail: value }));
                }}
              />
              <TextInput
                id="audit-organization"
                label="Organization ID"
                placeholder="Full organization ID"
                value={draft.organizationId}
                error={draftError}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setDraft((current) => ({ ...current, organizationId: value }));
                }}
              />
            </SimpleGrid>
            <Group gap="xs" mt="sm">
              <Button type="submit" leftSection={<IconFilter size={14} />} size="xs">
                Apply filters
              </Button>
              {(hasFilters || draft.eventType || draft.actorEmail || draft.organizationId) && (
                <Button variant="subtle" color="gray" size="xs" leftSection={<IconX size={14} />} onClick={handleReset}>
                  Clear
                </Button>
              )}
            </Group>
          </Box>
        </form>
        {content}
      </Paper>
    </>
  );
}
