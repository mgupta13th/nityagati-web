import { Anchor, Code, Modal, Stack, Table, Text } from "@mantine/core";
import { Link } from "react-router";
import { CopyableText } from "../components/CopyableText";
import { DateText } from "../components/DateText";
import { DetailList } from "../components/DetailList";
import type { AuditEventSummary } from "./auditEventsApi";
import { eventTypeLabel, metadataEntries } from "./eventFormat";

interface AuditEventDetailsProps {
  event: AuditEventSummary | null;
  onClose: () => void;
}

export function AuditEventDetails({ event, onClose }: AuditEventDetailsProps) {
  const entries = metadataEntries(event?.event_metadata);

  return (
    <Modal opened={event !== null} onClose={onClose} title="Audit event" size="lg" centered>
      {event && (
        <Stack gap="lg">
          <DetailList
            items={[
              { label: "Event", value: eventTypeLabel(event.event_type) },
              { label: "Type", value: <Code>{event.event_type}</Code> },
              { label: "Time", value: <DateText value={event.created_at} format="datetime" /> },
              { label: "Actor", value: event.actor_email },
              {
                label: "Organization",
                value: event.organization_id ? (
                  <Anchor component={Link} to={`/organizations/${event.organization_id}`} size="sm" onClick={onClose}>
                    {event.organization_id}
                  </Anchor>
                ) : null,
              },
              {
                label: "Target",
                value:
                  event.target_type && event.target_id ? (
                    <Stack gap={0}>
                      <Text size="xs" c="dimmed">
                        {event.target_type}
                      </Text>
                      <CopyableText value={event.target_id} label="Copy target ID" />
                    </Stack>
                  ) : null,
              },
              { label: "Event ID", value: <CopyableText value={event.id} label="Copy event ID" /> },
            ]}
          />
          <div>
            <Text size="xs" c="dimmed" fw={500} tt="uppercase" lts={0.3} mb={6}>
              Metadata
            </Text>
            {entries.length === 0 ? (
              <Text size="sm" c="dimmed">
                No metadata recorded.
              </Text>
            ) : (
              <Table withTableBorder withColumnBorders highlightOnHover={false} fz="sm">
                <Table.Tbody>
                  {entries.map(([key, value]) => (
                    <Table.Tr key={key}>
                      <Table.Td w="35%">
                        <Code>{key}</Code>
                      </Table.Td>
                      <Table.Td style={{ overflowWrap: "anywhere" }}>{value}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </div>
        </Stack>
      )}
    </Modal>
  );
}
