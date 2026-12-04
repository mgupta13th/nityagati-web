import { ActionIcon, Alert, Box, Checkbox, Code, Group, Stack, Text, Tooltip } from "@mantine/core";
import { IconAlertTriangle, IconCheck, IconCopy } from "@tabler/icons-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useDiscardGuard } from "./discardGuard";
import { notifyError } from "./feedback";

interface OneTimeCredentialProps {
  /** e.g. "Generated owner password". */
  label: string;
  password: string;
  acknowledged: boolean;
  onAcknowledgedChange: (value: boolean) => void;
  children?: ReactNode;
}

const COPIED_RESET_MS = 2000;

// Displays a generated password that the backend returns exactly once.
//
// Where the value lives: in memory only. It is held in the owning page's
// component state and, while that page is mounted, in its create mutation.
// The create mutations use gcTime: 0, so TanStack Query drops the result as
// soon as the page unmounts. It is never written to browser storage, the
// URL, notifications or logs.
//
// Until the user ticks "I have recorded this password securely":
// - closing or reloading the tab asks for confirmation (beforeunload);
// - any in-app navigation, including browser Back/Forward and Sign out,
//   asks before discarding it (useDiscardGuard).
export function OneTimeCredential({ label, password, acknowledged, onAcknowledgedChange, children }: OneTimeCredentialProps) {
  const codeRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (acknowledged) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      // Older browsers only prompt when returnValue is set.
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [acknowledged]);

  useDiscardGuard({
    when: !acknowledged,
    title: "Discard the generated password?",
    message:
      "You have not confirmed that this password is recorded. It is shown only once and cannot be retrieved later.",
    confirmLabel: "Leave and discard password",
    cancelLabel: "Stay on this page",
  });

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  function selectPassword() {
    const selection = window.getSelection();
    if (selection && codeRef.current) {
      selection.selectAllChildren(codeRef.current);
    }
  }

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is not available.");
      }
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {
      // Insecure origin, denied permission, or no clipboard API. The
      // password stays on screen; select it so it can be copied by hand.
      // The notification never includes the password itself.
      setCopied(false);
      selectPassword();
      notifyError(
        "The browser did not allow copying. The password is selected on screen: copy it with Ctrl+C (⌘C on Mac), or select it manually.",
        "Could not copy the password",
      );
    }
  }

  return (
    <Stack gap="md">
      <Alert color="yellow" variant="light" icon={<IconAlertTriangle size={18} />} title="Record this password now">
        It is shown only once and cannot be retrieved later. Share it with the account holder through a
        secure channel.
      </Alert>

      <Box>
        <Text size="sm" fw={500} mb={6} id="one-time-credential-label">
          {label}
        </Text>
        <Group gap="xs" wrap="nowrap">
          <Code
            ref={codeRef}
            fz="md"
            px="md"
            py={8}
            aria-labelledby="one-time-credential-label"
            data-testid="one-time-credential"
            style={{ letterSpacing: "0.04em", userSelect: "all", overflowWrap: "anywhere" }}
          >
            {password}
          </Code>
          <Tooltip label={copied ? "Copied" : "Copy password"}>
            <ActionIcon
              variant={copied ? "light" : "default"}
              color={copied ? "green" : undefined}
              size="lg"
              onClick={() => void copy()}
              aria-label={copied ? "Password copied" : "Copy password"}
            >
              {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
            </ActionIcon>
          </Tooltip>
        </Group>
      </Box>

      {children}

      <Checkbox
        checked={acknowledged}
        onChange={(event) => onAcknowledgedChange(event.currentTarget.checked)}
        label="I have recorded this password securely"
      />
    </Stack>
  );
}
