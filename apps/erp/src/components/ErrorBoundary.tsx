// Copied from apps/admin/src/components/ErrorBoundary.tsx.
import { Alert, Button, Code, Group, Stack, Text } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

// Catches rendering errors so a bug in one page shows a recoverable message
// instead of a blank screen. Data-loading errors are handled by each page;
// this is only for unexpected failures. The error text is shown in
// development builds only.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Web ERP page crashed", error, info.componentStack);
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <Alert color="red" variant="light" icon={<IconAlertTriangle size={18} />} title="This page could not be displayed" role="alert">
        <Stack gap="sm">
          <Text size="sm">
            Something unexpected went wrong while showing this page. Your session is unaffected. Try again, or go
            to another page using the navigation.
          </Text>
          {import.meta.env.DEV && (
            <Code block fz="xs">
              {error.message}
            </Code>
          )}
          <Group gap="xs">
            <Button size="xs" variant="default" onClick={() => this.setState({ error: null })}>
              Try again
            </Button>
            <Button size="xs" variant="subtle" onClick={() => window.location.reload()}>
              Reload the page
            </Button>
          </Group>
        </Stack>
      </Alert>
    );
  }
}
