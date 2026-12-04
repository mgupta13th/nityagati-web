import { Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconCheck } from "@tabler/icons-react";

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  /** Defaults to "Cancel". */
  cancelLabel?: string;
  /** Red confirm button for actions that remove access. */
  destructive?: boolean;
}

/**
 * Asks for confirmation in a modal. Resolves true only when the user
 * confirms; cancelling, closing or pressing Escape resolves false.
 */
export function confirmAction({
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
}: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const settle = (value: boolean) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };

    modals.openConfirmModal({
      title,
      centered: true,
      children: <Text size="sm">{message}</Text>,
      labels: { confirm: confirmLabel, cancel: cancelLabel },
      confirmProps: destructive ? { color: "red" } : undefined,
      onConfirm: () => settle(true),
      onCancel: () => settle(false),
      onClose: () => settle(false),
    });
  });
}

/** Success feedback. Never pass secrets (e.g. generated passwords) here. */
export function notifySuccess(message: string, title?: string) {
  notifications.show({
    title,
    message,
    color: "green",
    icon: <IconCheck size={16} />,
    autoClose: 4000,
  });
}

/** Error feedback for actions that have no inline place to report. Never pass secrets here. */
export function notifyError(message: string, title?: string) {
  notifications.show({
    title,
    message,
    color: "red",
    icon: <IconAlertTriangle size={16} />,
    autoClose: 10000,
  });
}
