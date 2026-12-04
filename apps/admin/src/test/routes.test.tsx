import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { installFakeBackend, ORG_A, ORG_A_DETAIL, page, withSignedInDefaults } from "./fakeBackend";
import { renderApp } from "./renderApp";

// Every route of the original Console, plus the M1 additions, renders its
// page inside the authenticated shell.
const ROUTES: [string, string][] = [
  ["/", "Overview"],
  ["/organizations", "Organizations"],
  ["/organizations/new", "Create organization"],
  [`/organizations/${ORG_A.id}`, ORG_A.name],
  [`/organizations/${ORG_A.id}/users`, `Users — ${ORG_A.name}`],
  ["/staff", "Platform Staff"],
  ["/staff/new", "Create staff account"],
  ["/audit-events", "Audit Logs"],
  ["/account", "My account"],
  ["/no/such/page", "Page not found"],
];

describe("routes", () => {
  it.each(ROUTES)("renders %s", async (route, heading) => {
    withSignedInDefaults(installFakeBackend())
      .on("GET", `/platform-admin/organizations/${ORG_A.id}`, { status: 200, body: ORG_A_DETAIL })
      .on("GET", `/platform-admin/organizations/${ORG_A.id}/users`, { status: 200, body: page([]) });
    renderApp({ route });
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
  });

  it("marks the current section in the sidebar", async () => {
    withSignedInDefaults(installFakeBackend()).on("GET", `/platform-admin/organizations/${ORG_A.id}`, {
      status: 200,
      body: ORG_A_DETAIL,
    });
    renderApp({ route: `/organizations/${ORG_A.id}` });
    await screen.findByRole("heading", { level: 1, name: ORG_A.name });

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Organizations" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
  });

  it("shows breadcrumbs that link back up the hierarchy", async () => {
    withSignedInDefaults(installFakeBackend())
      .on("GET", `/platform-admin/organizations/${ORG_A.id}`, { status: 200, body: ORG_A_DETAIL })
      .on("GET", `/platform-admin/organizations/${ORG_A.id}/users`, { status: 200, body: page([]) });
    renderApp({ route: `/organizations/${ORG_A.id}/users` });
    await screen.findByRole("heading", { level: 1, name: `Users — ${ORG_A.name}` });

    const crumbLink = screen.getAllByRole("link", { name: ORG_A.name })[0];
    expect(crumbLink).toHaveAttribute("href", `/organizations/${ORG_A.id}`);
  });

  it("requires a session for unknown URLs too", async () => {
    installFakeBackend();
    renderApp({ route: "/no/such/page", signedIn: false });
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByText("Page not found")).not.toBeInTheDocument();
  });
});
