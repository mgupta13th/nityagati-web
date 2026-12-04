import { Button, Center, Paper, Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { ErrorState, LoadingState } from "../components/states";
import { BrandMark } from "../layouts/BrandMark";
import { useAuth } from "./AuthContext";

export interface LoginRedirectState {
  from?: string;
}

// Guards every Console route. Signed-out visitors go to /login, which
// returns them to the page they asked for after signing in. When the
// session could not be checked because of a temporary failure, the token
// is kept and the user can retry instead of being signed out.
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { status, sessionError, retrySession, logout } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <Center mih="100vh">
        <LoadingState label="Checking your session..." />
      </Center>
    );
  }

  if (status === "error") {
    return (
      <Center mih="100vh" p="md" bg="gray.0">
        <Paper p="xl" maw={460} w="100%">
          <Stack gap="lg">
            <BrandMark />
            <ErrorState
              title="Unable to check your session"
              message={sessionError ?? "Please try again."}
              onRetry={retrySession}
            >
              <Button size="xs" variant="subtle" color="gray" onClick={logout}>
                Sign out
              </Button>
            </ErrorState>
          </Stack>
        </Paper>
      </Center>
    );
  }

  if (status === "unauthenticated") {
    const from = `${location.pathname}${location.search}`;
    const state: LoginRedirectState = from && from !== "/" ? { from } : {};
    return <Navigate to="/login" replace state={state} />;
  }

  return <>{children}</>;
}
