import { SimpleGrid, Stack, Text } from "@mantine/core";
import type { ReactNode } from "react";

export interface DetailItem {
  label: string;
  value: ReactNode;
}

/** Label/value pairs, two columns on wider screens. Empty values show "—". */
export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg" verticalSpacing="md" component="dl" m={0}>
      {items.map((item) => (
        <Stack key={item.label} gap={2}>
          <Text component="dt" size="xs" c="dimmed" fw={500} tt="uppercase" lts={0.3}>
            {item.label}
          </Text>
          <Text component="dd" size="sm" m={0} style={{ overflowWrap: "anywhere" }}>
            {item.value === null || item.value === undefined || item.value === "" ? "—" : item.value}
          </Text>
        </Stack>
      ))}
    </SimpleGrid>
  );
}
