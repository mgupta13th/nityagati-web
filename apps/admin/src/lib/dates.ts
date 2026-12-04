// Backend timestamps are ISO strings WITHOUT a UTC offset: the columns are
// `DateTime` without timezone, filled by PostgreSQL `now()`, so they hold
// the wall-clock time of the database server's `timezone` setting. The
// browser cannot know that setting, so it is configured per build:
//
//   VITE_SERVER_TIMESTAMPS=utc    (default) the database runs in UTC. This
//                                 is the postgres Docker image default, used
//                                 in production (not yet verified there).
//   VITE_SERVER_TIMESTAMPS=local  the database runs in the viewer's own
//                                 timezone, e.g. a local Windows PostgreSQL
//                                 installed with Asia/Calcutta.
//
// Timestamps that do carry an offset are always respected as-is. The proper
// fix is for the backend to send offsets (a separate backend change).

export type ServerTimestampMode = "utc" | "local";

export const SERVER_TIMESTAMP_MODE: ServerTimestampMode =
  String(import.meta.env.VITE_SERVER_TIMESTAMPS ?? "utc").trim().toLowerCase() === "local" ? "local" : "utc";

const HAS_TIMEZONE = /(Z|[+-]\d{2}:?\d{2})$/i;

export function parseServerTimestamp(value: string, mode: ServerTimestampMode = SERVER_TIMESTAMP_MODE): Date {
  const trimmed = value.trim();
  if (HAS_TIMEZONE.test(trimmed)) return new Date(trimmed);
  // An ISO date-time without an offset is parsed as local time by the spec.
  return new Date(mode === "utc" ? `${trimmed}Z` : trimmed);
}

const LOCALE = "en-IN";

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

function isValid(date: Date): boolean {
  return !Number.isNaN(date.getTime());
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = parseServerTimestamp(value);
  return isValid(date) ? dateFormatter.format(date) : value;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = parseServerTimestamp(value);
  return isValid(date) ? dateTimeFormatter.format(date) : value;
}

/** Unambiguous UTC form, for tooltips. */
export function formatUtc(value: string | null | undefined): string {
  if (!value) return "";
  const date = parseServerTimestamp(value);
  return isValid(date) ? `${date.toISOString().replace("T", " ").slice(0, 19)} UTC` : value;
}
