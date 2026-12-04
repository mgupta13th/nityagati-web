import { ActionIcon, Anchor, Stack, Table, Text, Tooltip } from "@mantine/core";
import { IconFileDescription } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";
import { DateText } from "../components/DateText";
import { AuditEventDetails } from "./AuditEventDetails";
import type { AuditEventSummary } from "./auditEventsApi";
import { eventSummary, eventTypeLabel } from "./eventFormat";

function organizationLabel(event: AuditEventSummary): string | null {
  const name = event.event_metadata?.organization_name;
  if (typeof name === "string" && name.trim()) return name;
  return event.organization_id ? `${event.organization_id.slice(0, 8)}…` : null;
}

interface AuditEventsTableProps {
  events: AuditEventSummary[];
  /** Compact mode for the Overview: fewer columns. */
  compact?: boolean;
}

export function AuditEventsTable({ events, compact = false }: AuditEventsTableProps) {
  const [selected, setSelected] = useState<AuditEventSummary | null>(null);

  return (
    <>
      <Table.ScrollContainer minWidth={compact ? 560 : 820}>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th w={compact ? undefined : 190}>Time</Table.Th>
              <Table.Th>Event</Table.Th>
              <Table.Th>Actor</Table.Th>
              {!compact && <Table.Th>Organization</Table.Th>}
              <Table.Th aria-label="Details" w={48} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {events.map((event) => {
              const summary = eventSummary(event);
              const orgLabel = organizationLabel(event);
              return (
                <Table.Tr key={event.id}>
                  <Table.Td>
                    <DateText value={event.created_at} format="datetime" />
                  </Table.Td>
                  <Table.Td>
                    <Stack gap={0}>
                      <Text size="sm" fw={500}>
                        {eventTypeLabel(event.event_type)}
                      </Text>
                      {summary && (
                        <Text size="xs" c="dimmed" style={{ overflowWrap: "anywhere" }}>
                          {summary}
                        </Text>
                      )}
                    </Stack>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" style={{ overflowWrap: "anywhere" }}>
                      {event.actor_email}
                    </Text>
                  </Table.Td>
                  {!compact && (
                    <Table.Td>
                      {event.organization_id && orgLabel ? (
                        <Anchor component={Link} to={`/organizations/${event.organization_id}`} size="sm">
                          {orgLabel}
                        </Anchor>
                      ) : (
                        <Text size="sm" c="dimmed">
                          —
                        </Text>
                      )}
                    </Table.Td>
                  )}
                  <Table.Td>
                    <Tooltip label="View details">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        onClick={() => setSelected(event)}
                        aria-label={`View details of ${eventTypeLabel(event.event_type)} event`}
                      >
                        <IconFileDescription size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      <AuditEventDetails event={selected} onClose={() => setSelected(null)} />
    </>
  );
}
