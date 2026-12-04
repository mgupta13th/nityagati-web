import { Text, Tooltip, type TextProps } from "@mantine/core";
import { formatDate, formatDateTime, formatUtc } from "../lib/dates";

interface DateTextProps extends TextProps {
  value: string | null | undefined;
  /** "date" for list columns, "datetime" where the time matters (audit). */
  format?: "date" | "datetime";
}

/** A server timestamp in the viewer's local time, with the UTC value on hover. */
export function DateText({ value, format = "date", ...textProps }: DateTextProps) {
  const label = format === "datetime" ? formatDateTime(value) : formatDate(value);
  const utc = formatUtc(value);

  return (
    <Tooltip label={utc} disabled={!utc} openDelay={300}>
      <Text component="time" dateTime={value ?? undefined} size="sm" {...textProps}>
        {label}
      </Text>
    </Tooltip>
  );
}
