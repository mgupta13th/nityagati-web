import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../app/AppProviders";
import { appRoutes } from "../app/AppRoutes";
import { createQueryClient } from "../app/queryClient";
import { SessionProvider, type Session } from "../session/session";
import { installFakeBackend } from "./fakeBackend";
import { OWNER_PERMISSIONS } from "./renderApp";

// Cached data belongs to one session. With the app's real query client (data
// stays fresh for 30 seconds), a second session must never be shown the first
// session's organization, even for a moment.

const FIRST: Session = { id: "session-1", token: "token-1", user: { name: "First User", role: "OWNER" } };
const SECOND: Session = { id: "session-2", token: "token-2", user: { name: "Second User", role: "OWNER" } };

function organizationFor(token: string | undefined) {
  const name = token === "Bearer token-1" ? "First Organization" : "Second Organization";
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name,
    address: null, email: null, mobile: null, gstin: null, pan: null, logo_url: null, signature_url: null,
    footer_text: null, terms_and_conditions: null,
    created_at: "2026-11-02T09:30:00", updated_at: "2026-11-02T09:30:00",
  };
}

describe("cached data and sessions", () => {
  it("never shows a previous session's organization to the next session", async () => {
    installFakeBackend()
      .on("GET", "/permissions/me", { status: 200, body: OWNER_PERMISSIONS })
      .on("GET", "/organization", (request) => ({ status: 200, body: organizationFor(request.headers.authorization) }));
    const queryClient = createQueryClient(); // staleTime 30 s, as in the app
    const router = createMemoryRouter(appRoutes, { initialEntries: ["/"] });
    const app = (session: Session) => (
      <AppProviders queryClient={queryClient} testEnvironment>
        <SessionProvider value={{ session, signOut: vi.fn() }}>
          <RouterProvider router={router} />
        </SessionProvider>
      </AppProviders>
    );

    const { rerender } = render(app(FIRST));
    expect(await screen.findByText("First Organization")).toBeInTheDocument();

    rerender(app(SECOND));
    // Immediately after the switch: the first session's data is not reused.
    expect(screen.queryByText("First Organization")).not.toBeInTheDocument();
    expect(await screen.findByText("Second Organization")).toBeInTheDocument();
    expect(screen.queryByText("First Organization")).not.toBeInTheDocument();
  });
});
