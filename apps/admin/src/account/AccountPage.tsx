import { Alert, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { IconInfoCircle, IconLogout } from "@tabler/icons-react";
import { useAuth } from "../auth/AuthContext";
import { CopyableText } from "../components/CopyableText";
import { DetailList } from "../components/DetailList";
import { PageHeader } from "../components/PageHeader";

const expiryFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

// Read-only in M1. The backend has no endpoint for a Platform Staff member
// to change their own password, so none is offered here.
export default function AccountPage() {
  const { staff, expiresAt, logout } = useAuth();

  return (
    <>
      <PageHeader
        title="My account"
        description="Your Platform Staff identity and current session."
        breadcrumbs={[{ label: "Overview", to: "/" }, { label: "My account" }]}
      />
      <Stack gap="lg" maw={880}>
        <Paper p="lg">
          <Stack gap="md">
            <Title order={2} size="h5">
              Identity
            </Title>
            <DetailList
              items={[
                { label: "Name", value: staff?.name },
                { label: "Email", value: staff?.email },
                { label: "Staff ID", value: staff ? <CopyableText value={staff.id} label="Copy staff ID" /> : null },
                { label: "Access", value: "Full Console access (all active staff accounts have the same access)" },
              ]}
            />
          </Stack>
        </Paper>

        <Paper p="lg">
          <Stack gap="md">
            <Title order={2} size="h5">
              Session
            </Title>
            <DetailList
              items={[
                { label: "Stored in", value: "This browser tab only. Closing the tab ends the session." },
                {
                  label: "Expires",
                  value: expiresAt ? expiryFormatter.format(expiresAt) : "Unknown",
                },
              ]}
            />
            <Text size="sm" c="dimmed">
              When the session expires you are asked to sign in again. Deactivated accounts lose access on
              their next request.
            </Text>
            <Group>
              <Button variant="default" color="red" leftSection={<IconLogout size={16} />} onClick={logout}>
                Sign out
              </Button>
            </Group>
          </Stack>
        </Paper>

        <Alert color="gray" variant="light" icon={<IconInfoCircle size={18} />} title="Password">
          Changing your password is not available in the Console yet: the backend does not provide this for
          Platform Staff accounts today.
        </Alert>
      </Stack>
    </>
  );
}
