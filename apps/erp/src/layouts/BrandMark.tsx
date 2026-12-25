import { Box, Group, Text } from "@mantine/core";

/** Text wordmark: the Nityagati name plus the application name (as in the Console). */
export function BrandMark() {
  return (
    <Group gap={10} wrap="nowrap">
      <Box
        aria-hidden
        w={28}
        h={28}
        bg="navy.7"
        c="white"
        fw={700}
        fz={15}
        style={{ borderRadius: 6, display: "grid", placeItems: "center", flexShrink: 0 }}
      >
        N
      </Box>
      <Box lh={1.15}>
        <Text fw={700} size="sm" c="navy.7">
          Nityagati
        </Text>
        <Text size="xs" c="dimmed">
          ERP
        </Text>
      </Box>
    </Group>
  );
}
