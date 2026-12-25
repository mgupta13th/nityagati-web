import { Badge, Container, Group, Stack, Text, Title } from "@mantine/core";

// Shown for every address while signed out. Sign-in arrives with sprint F3;
// until then the running app never has a session, so this is all it shows.
// It reveals nothing about which pages exist.
export function SignedOutPage() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

  return (
    <Container size="sm" py="xl">
      <Stack gap="sm">
        <Group gap="sm">
          <Title order={1}>Nityagati ERP</Title>
          <Badge color="gray">In development</Badge>
        </Group>
        <Text>This is the application foundation. No ERP functionality is available yet.</Text>
        <Text size="sm" c="dimmed">
          Sign-in is not available yet.
        </Text>
        <Text size="sm" c="dimmed">
          API: {apiBaseUrl}
        </Text>
      </Stack>
    </Container>
  );
}
