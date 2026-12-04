import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../app/AppProviders";
import { ErrorBoundary } from "./ErrorBoundary";
import { OneTimeCredential } from "./OneTimeCredential";

function Boom(): never {
  throw new Error("kaboom");
}

describe("ErrorBoundary", () => {
  it("replaces a crashed page with a recoverable message", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <AppProviders testEnvironment>
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      </AppProviders>,
    );
    expect(screen.getByText("This page could not be displayed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});

function Credential() {
  const [acknowledged, setAcknowledged] = useState(false);
  return (
    <OneTimeCredential
      label="Generated password"
      password="s3cret-once"
      acknowledged={acknowledged}
      onAcknowledgedChange={setAcknowledged}
    />
  );
}

// The component blocks in-app navigation, which needs a data router.
function CredentialHarness() {
  const [router] = useState(() => createMemoryRouter([{ path: "/", element: <Credential /> }]));
  return (
    <AppProviders testEnvironment>
      <RouterProvider router={router} />
    </AppProviders>
  );
}

function fireBeforeUnload(): boolean {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

describe("OneTimeCredential", () => {
  it("warns before the tab is closed until the password is acknowledged", async () => {
    const user = userEvent.setup();
    render(<CredentialHarness />);
    expect(screen.getByTestId("one-time-credential")).toHaveTextContent("s3cret-once");
    expect(fireBeforeUnload()).toBe(true);

    await user.click(screen.getByLabelText("I have recorded this password securely"));
    expect(fireBeforeUnload()).toBe(false);
  });
});
