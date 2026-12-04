import { Group, Pagination, Text } from "@mantine/core";

interface ListFooterProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function totalPagesFor(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function ListFooter({ page, pageSize, total, onPageChange }: ListFooterProps) {
  const totalPages = totalPagesFor(total, pageSize);
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <Group justify="space-between" gap="sm" px="md" py="sm" wrap="wrap">
      <Text size="sm" c="dimmed">
        {total === 0 ? "No results" : `Showing ${first}–${last} of ${total}`}
      </Text>
      {totalPages > 1 && (
        <Pagination
          size="sm"
          total={totalPages}
          value={Math.min(page, totalPages)}
          onChange={onPageChange}
          getControlProps={(control) => ({
            "aria-label": control === "previous" ? "Previous page" : control === "next" ? "Next page" : control,
          })}
          getItemProps={(item) => ({ "aria-label": `Page ${item}` })}
        />
      )}
    </Group>
  );
}
