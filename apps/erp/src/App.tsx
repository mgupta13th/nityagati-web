import { Badge, Container, Group, Stack, Text, Title } from "@mantine/core";
import { AppProviders } from "./app/AppProviders";

interface AppProps {
  testEnvironment?: boolean;
}

// Foundation placeholder (WEB-007 sprint F1). No sign-in, navigation, API
// call or ERP module exists yet; those arrive in later, separately approved
// sprints (docs/web-erp/development-plan.md).
export default function App({ testEnvironment = false }: AppProps) {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

  return (
    <AppProviders testEnvironment={testEnvironment}>
      <Container size="sm" py="xl">
        <Stack gap="sm">
          <Group gap="sm">
            <Title order={1}>Nityagati ERP</Title>
            <Badge color="gray">In development</Badge>
          </Group>
          <Text>This is the application foundation. No ERP functionality is available yet.</Text>
          <Text size="sm" c="dimmed">
            API: {apiBaseUrl}
          </Text>
        </Stack>
      </Container>
    </AppProviders>
  );
}
