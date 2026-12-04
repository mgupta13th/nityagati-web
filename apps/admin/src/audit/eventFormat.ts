import type { AuditEventSummary } from "./auditEventsApi";

// Event types the backend writes today (FactoryFlow360
// organization_provisioning_service, organization_service,
// platform_staff_management_service). Unknown types are still shown,
// humanised from their code.
export const KNOWN_EVENT_TYPES: Record<string, string> = {
  ORGANIZATION_PROVISIONED: "Organization provisioned",
  ORGANIZATION_STATUS_CHANGED: "Organization status changed",
  PLATFORM_STAFF_ACCOUNT_CREATED: "Staff account created",
  PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED: "Staff account status changed",
};

export function eventTypeLabel(eventType: string): string {
  if (KNOWN_EVENT_TYPES[eventType]) return KNOWN_EVENT_TYPES[eventType];
  const lower = eventType.replace(/_/g, " ").toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function text(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return null;
}

function statusWord(value: unknown): string | null {
  const raw = text(value);
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : null;
}

/** One readable line describing what happened, built from the metadata. */
export function eventSummary(event: AuditEventSummary): string {
  const meta = event.event_metadata ?? {};
  switch (event.event_type) {
    case "ORGANIZATION_PROVISIONED": {
      const name = text(meta.organization_name);
      const owner = text(meta.owner_mobile);
      return [name ? `Created ${name}` : "Created an organization", owner ? `owner ${owner}` : null]
        .filter(Boolean)
        .join(", ");
    }
    case "ORGANIZATION_STATUS_CHANGED": {
      const name = text(meta.organization_name) ?? "Organization";
      const from = statusWord(meta.old_status);
      const to = statusWord(meta.new_status);
      return from && to ? `${name}: ${from} → ${to}` : `${name}: status changed`;
    }
    case "PLATFORM_STAFF_ACCOUNT_CREATED": {
      const email = text(meta.email);
      return email ? `Created ${email}` : "Created a staff account";
    }
    case "PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED": {
      const email = text(meta.email) ?? "Staff account";
      if (typeof meta.active === "boolean") return `${email}: ${meta.active ? "activated" : "deactivated"}`;
      return `${email}: status changed`;
    }
    default:
      return "";
  }
}

/** Metadata as label/value strings for the details view. */
export function metadataEntries(metadata: Record<string, unknown> | null | undefined): [string, string][] {
  return Object.entries(metadata ?? {}).map(([key, value]) => [
    key,
    typeof value === "string" ? value : JSON.stringify(value),
  ]);
}
