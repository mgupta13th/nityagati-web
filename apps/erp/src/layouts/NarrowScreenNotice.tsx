import { Alert } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { IconDeviceDesktop } from "@tabler/icons-react";

// O11 (decided 2026-12-25): the Web ERP is designed for 1280 px and fully usable
// down to 1024 px. Below that it still works, but asks for a wider window
// instead of promising a layout it was not designed for.
export const MIN_SUPPORTED_WIDTH = 1024;

export function NarrowScreenNotice() {
  const narrow = useMediaQuery(`(max-width: ${MIN_SUPPORTED_WIDTH - 0.02}px)`);
  if (!narrow) return null;
  return (
    <Alert color="yellow" variant="light" icon={<IconDeviceDesktop size={18} />} mb="md" role="status">
      The Nityagati ERP is designed for screens at least {MIN_SUPPORTED_WIDTH} pixels wide. Widen the window, or use
      the Android app on small screens.
    </Alert>
  );
}
