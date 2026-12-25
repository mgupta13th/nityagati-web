import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ALL_NAV_ITEMS, NAV_SECTIONS } from "../layouts/navigation";
import {
  DEMO_ORGANIZATION,
  LIMITED_MANAGER_PERMISSIONS,
  OWNER,
  renderApp,
  TEST_ORGANIZATION,
  TEST_TOKEN,
} from "./renderApp";

const nav = () => screen.getByRole("navigation", { name: "Main navigation" });

/** A menu link's exact accessible name: the label, plus "In development" for Wave B entries. */
const linkName = (label: string) => new RegExp(`^${label}( In development)?$`);

async function menuLoaded() {
  await within(nav()).findByRole("link", { name: linkName("Dashboard") });
}

describe("signed out", () => {
  it.each(["/", "/books/day-book", "/no-such-page"])("shows only the signed-out page at %s, and calls no API", (route) => {
    const { backend } = renderApp({ route, session: null });
    expect(screen.getByRole("heading", { name: "Nityagati ERP" })).toBeInTheDocument();
    expect(screen.getByText("Sign-in is not available yet.")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByText("Page not found")).not.toBeInTheDocument();
    expect(backend.requests).toHaveLength(0);
  });
});

describe("the shell", () => {
  it("shows the organization, the user and the page, and loads both with the session token only", async () => {
    const { backend } = renderApp();
    await menuLoaded();
    expect(await screen.findByTestId("organization-name")).toHaveTextContent(TEST_ORGANIZATION.name);
    expect(screen.getByText(OWNER.user.name)).toBeInTheDocument();
    expect(screen.getByText("Owner")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();

    expect(backend.requestsTo("GET", "/permissions/me")).toHaveLength(1);
    expect(backend.requestsTo("GET", "/organization")).toHaveLength(1);
    for (const request of backend.requests) {
      expect(request.headers.authorization).toBe(`Bearer ${TEST_TOKEN}`);
      expect([...request.query.keys()]).toEqual([]); // never an organization ID from the client
    }
  });

  it("titles the browser tab with the page", async () => {
    renderApp({ route: "/books/ledger" });
    await menuLoaded();
    await waitFor(() => expect(document.title).toBe("Ledger · Nityagati ERP"));
  });

  it("shows every section and entry to an owner, with Wave B marked in development", async () => {
    renderApp();
    await menuLoaded();
    for (const section of NAV_SECTIONS) {
      if (section.title) expect(within(nav()).getByText(section.title)).toBeInTheDocument();
      for (const item of section.items) {
        const link = within(nav()).getByRole("link", { name: linkName(item.label) });
        expect(link).toHaveAttribute("href", item.to);
        if (item.wave === "B") expect(within(link).getByText("In development")).toBeInTheDocument();
      }
    }
  });

  it("hides entries the user's permissions do not allow, and keeps the rest", async () => {
    renderApp({ permissions: LIMITED_MANAGER_PERMISSIONS });
    await menuLoaded();
    for (const hidden of ["Trial balance", "Profit and loss", "Balance sheet", "Stock valuation", "Products"]) {
      expect(within(nav()).queryByRole("link", { name: linkName(hidden) })).not.toBeInTheDocument();
    }
    for (const shown of ["Day book", "Ledger", "Cash flow", "Outstanding", "Parties", "Units", "Ledger accounts", "Sales", "Approvals"]) {
      expect(within(nav()).getByRole("link", { name: linkName(shown) })).toBeInTheDocument();
    }
  });

  it("follows a menu link to its own address and marks it as the current page", async () => {
    const { user, router } = renderApp();
    await menuLoaded();
    await user.click(within(nav()).getByRole("link", { name: linkName("Trial balance") }));
    expect(router.state.location.pathname).toBe("/books/trial-balance");
    expect(screen.getByRole("heading", { name: "Trial balance" })).toBeInTheDocument();
    expect(within(nav()).getByRole("link", { name: linkName("Trial balance") })).toHaveAttribute("aria-current", "page");
    expect(within(nav()).getByRole("link", { name: linkName("Dashboard") })).not.toHaveAttribute("aria-current");
  });

  it("shows the not-found page inside the shell for an unknown address", async () => {
    renderApp({ route: "/books/no-such-report" });
    await menuLoaded();
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByText(/There is nothing at \/books\/no-such-report/)).toBeInTheDocument();
  });

  it("signs out from the account menu", async () => {
    const { user, signOut } = renderApp();
    await menuLoaded();
    await user.click(screen.getByRole("button", { name: "Account menu" }));
    expect(await screen.findByRole("menuitem", { name: "Change password" })).toHaveAttribute("href", "/account/password");
    await user.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("shows the build identifier and the API host", async () => {
    renderApp();
    await menuLoaded();
    expect(screen.getByTestId("build-id")).toHaveTextContent("Build local");
    expect(within(nav()).getByText("api.test")).toBeInTheDocument();
    expect(within(nav()).queryByText("Local")).not.toBeInTheDocument();
  });
});

describe("every page has its own address", () => {
  it.each(ALL_NAV_ITEMS.map((item) => [item.to, item]))("%s shows its page, marked in development", async (_to, item) => {
    renderApp({ route: item.to });
    await menuLoaded();
    const main = screen.getByRole("main");
    expect(within(main).getByRole("heading", { name: item.label })).toBeInTheDocument();
    expect(within(main).getByText("This page is in development")).toBeInTheDocument();
  });

  it("gives every entry a distinct address", () => {
    const addresses = ALL_NAV_ITEMS.map((item) => item.to);
    expect(new Set(addresses).size).toBe(addresses.length);
  });
});

describe("the Demo marker", () => {
  it("is shown for the Nityagati Demo organization", async () => {
    renderApp({ organization: DEMO_ORGANIZATION });
    expect(await screen.findByLabelText("Demo organization: not real data")).toHaveTextContent("Demo");
  });

  it("is not shown for any other organization", async () => {
    renderApp();
    await screen.findByTestId("organization-name");
    expect(screen.queryByLabelText("Demo organization: not real data")).not.toBeInTheDocument();
  });
});

describe("loading failures", () => {
  it("explains a permissions failure and loads the menu after a retry", async () => {
    const { user, backend } = renderApp({
      backendRoutes: (b) => b.on("GET", "/permissions/me", { status: 503, body: { detail: "Service unavailable" } }),
    });
    expect(await screen.findByText("The menu could not be loaded")).toBeInTheDocument();
    expect(screen.getByText("Service unavailable")).toBeInTheDocument();
    backend.on("GET", "/permissions/me", { status: 200, body: LIMITED_MANAGER_PERMISSIONS });
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await menuLoaded();
    expect(within(nav()).queryByRole("link", { name: linkName("Trial balance") })).not.toBeInTheDocument();
  });

  it("says so when the organization cannot be loaded, and keeps the menu", async () => {
    renderApp({
      backendRoutes: (b) => b.on("GET", "/organization", { status: 500, body: { detail: "Internal Server Error" } }),
    });
    expect(await screen.findByText("Organization not loaded")).toBeInTheDocument();
    await menuLoaded();
  });
});

describe("narrow screens (O11)", () => {
  it("asks for a wider window below 1024 pixels", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("max-width: 1023.98px"),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );
    renderApp();
    expect(await screen.findByText(/designed for screens at least 1024 pixels wide/)).toBeInTheDocument();
  });

  it("shows no notice on a wide screen", async () => {
    renderApp();
    await menuLoaded();
    expect(screen.queryByText(/designed for screens at least 1024 pixels wide/)).not.toBeInTheDocument();
  });
});
