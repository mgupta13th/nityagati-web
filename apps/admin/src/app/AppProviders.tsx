import { MantineProvider } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { createQueryClient } from "./queryClient";
import { theme } from "./theme";

interface AppProvidersProps {
  children: ReactNode;
  /** Tests pass their own client (no retries) and disable transitions. */
  queryClient?: QueryClient;
  testEnvironment?: boolean;
}

export function AppProviders({ children, queryClient, testEnvironment = false }: AppProvidersProps) {
  const [client] = useState(() => queryClient ?? createQueryClient());

  return (
    <MantineProvider theme={theme} forceColorScheme="light" env={testEnvironment ? "test" : "default"}>
      <QueryClientProvider client={client}>
        <ModalsProvider>
          {/* Bottom-right, so notifications never cover the header menu or page actions. */}
          <Notifications position="bottom-right" limit={4} />
          {children}
        </ModalsProvider>
      </QueryClientProvider>
    </MantineProvider>
  );
}
