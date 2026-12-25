import { MantineProvider } from "@mantine/core";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { createQueryClient } from "./queryClient";
import { theme } from "./theme";

interface AppProvidersProps {
  children: ReactNode;
  /** Tests pass their own client (no retries). */
  queryClient?: QueryClient;
  /** Tests disable Mantine transitions. */
  testEnvironment?: boolean;
}

// App-wide providers, as in apps/admin/src/app/AppProviders.tsx.
export function AppProviders({ children, queryClient, testEnvironment = false }: AppProvidersProps) {
  const [client] = useState(() => queryClient ?? createQueryClient());

  return (
    <MantineProvider theme={theme} forceColorScheme="light" env={testEnvironment ? "test" : "default"}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </MantineProvider>
  );
}
