import { MantineProvider } from "@mantine/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

let crash = true;
function Page() {
  if (crash) throw new Error("Boom");
  return <p>The page works</p>;
}

describe("ErrorBoundary", () => {
  beforeEach(() => {
    crash = true;
    vi.spyOn(console, "error").mockImplementation(() => {}); // React logs caught errors
  });
  afterEach(() => vi.restoreAllMocks());

  it("shows a recoverable message instead of a blank page, and recovers on retry", async () => {
    render(
      <MantineProvider env="test">
        <ErrorBoundary>
          <Page />
        </ErrorBoundary>
      </MantineProvider>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("This page could not be displayed");
    crash = false;
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("The page works")).toBeInTheDocument();
  });
});
