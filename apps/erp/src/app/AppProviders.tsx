import { MantineProvider } from "@mantine/core";
import type { ReactNode } from "react";
import { theme } from "./theme";

interface AppProvidersProps {
  children: ReactNode;
  /** Tests disable Mantine transitions. */
  testEnvironment?: boolean;
}

// App-wide providers. Later sprints add the data layer (F2) and the session
// (F3) here, following apps/admin/src/app/AppProviders.tsx.
export function AppProviders({ children, testEnvironment = false }: AppProvidersProps) {
  return (
    <MantineProvider theme={theme} forceColorScheme="light" env={testEnvironment ? "test" : "default"}>
      {children}
    </MantineProvider>
  );
}
