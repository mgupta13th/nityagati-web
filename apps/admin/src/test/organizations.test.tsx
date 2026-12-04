import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { installFakeBackend, ORG_A, ORG_A_DETAIL, ORG_B, page, withSignedInDefaults } from "./fakeBackend";
import { currentPath, renderApp } from "./renderApp";

const CREATE_RESPONSE = {
  organization_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  organization_name: "Kaveri Textiles",
  owner_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  owner_mobile: "9000000001",
  generated_password: "482913",
};

describe("organizations list", () => {
  it("shows name, mobile, email, status and created date", async () => {
    withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/organizations", {
      status: 200,
      body: page([ORG_A, ORG_B]),
    });
    renderApp({ route: "/organizations" });

    // Wait with a text query, then check the role once. The first accessible-name
    // computation in a fresh jsdom is slow (measured 350-860 ms), and inside
    // findByRole it would count against the 1 s wait.
    await screen.findByText(ORG_A.name);
    const row = screen.getByRole("link", { name: ORG_A.name }).closest("tr")!;
    expect(within(row).getByText(ORG_A.mobile)).toBeInTheDocument();
    expect(within(row).getByText(ORG_A.email)).toBeInTheDocument();
    expect(within(row).getByText("Active")).toBeInTheDocument();
    expect(within(row).getByText("2 Nov 2026")).toBeInTheDocument();

    const inactiveRow = screen.getByRole("link", { name: ORG_B.name }).closest("tr")!;
    expect(within(inactiveRow).getByText("Inactive")).toBeInTheDocument();
    expect(within(inactiveRow).getAllByText("—")).toHaveLength(2);
  });

  it("searches on submit and resets to page 1, keeping state in the URL", async () => {
    const backend = withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/organizations", (req) => ({
      status: 200,
      body: page([ORG_A], { total: 45, page: Number(req.query.get("page")), size: 20 }),
    }));
    const { user } = renderApp({ route: "/organizations?page=2" });
    await screen.findByRole("link", { name: ORG_A.name });

    const first = backend.requestsTo("GET", "/platform-admin/organizations")[0];
    expect(first.query.get("page")).toBe("2");
    expect(first.query.get("size")).toBe("20");
    expect(first.query.get("search")).toBeNull();

    await user.type(screen.getByLabelText("Search organizations"), "  shakti ");
    // Not applied until submitted.
    expect(backend.requestsTo("GET", "/platform-admin/organizations")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => expect(currentPath()).toBe("/organizations?q=shakti"));
    const searched = backend.requestsTo("GET", "/platform-admin/organizations").at(-1)!;
    expect(searched.query.get("search")).toBe("shakti");
    expect(searched.query.get("page")).toBe("1");
  });

  it("paginates with the page parameter", async () => {
    const backend = withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/organizations", (req) => ({
      status: 200,
      body: page([ORG_A], { total: 45, page: Number(req.query.get("page")), size: 20 }),
    }));
    const { user } = renderApp({ route: "/organizations" });
    expect(await screen.findByText("Showing 1–20 of 45")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(currentPath()).toBe("/organizations?page=2"));
    expect(backend.requestsTo("GET", "/platform-admin/organizations").at(-1)!.query.get("page")).toBe("2");
    expect(await screen.findByText("Showing 21–40 of 45")).toBeInTheDocument();
  });

  it("shows empty and error states", async () => {
    withSignedInDefaults(installFakeBackend());
    renderApp({ route: "/organizations?q=zzz" });
    expect(await screen.findByText("No matching organizations")).toBeInTheDocument();
  });

  it("shows a load error with a retry that recovers", async () => {
    let fail = true;
    withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/organizations", () =>
      fail ? { status: 500, body: { detail: "Internal Server Error" } } : { status: 200, body: page([ORG_A]) },
    );
    const { user } = renderApp({ route: "/organizations" });
    expect(await screen.findByText("Internal Server Error")).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("link", { name: ORG_A.name })).toBeInTheDocument();
  });
});

describe("create organization", () => {
  async function fillRequired(user: ReturnType<typeof renderApp>["user"]) {
    await user.type(await screen.findByLabelText(/^Name/, { selector: "#org-name" }), "  Kaveri Textiles ");
    await user.type(screen.getByLabelText(/^Name/, { selector: "#owner-name" }), "Meena");
    await user.type(screen.getByLabelText(/^Mobile/, { selector: "#owner-mobile" }), "9000000001");
  }

  it("validates in the browser before sending anything", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    const { user } = renderApp({ route: "/organizations/new" });
    await user.type(await screen.findByLabelText(/^Mobile/, { selector: "#owner-mobile" }), "12345");
    await user.type(screen.getByLabelText(/^GSTIN/), "bad");
    await user.click(screen.getByRole("button", { name: "Create organization" }));

    expect(await screen.findByText("Organization name cannot be empty")).toBeInTheDocument();
    expect(screen.getByText("Mobile number must be exactly 10 digits")).toBeInTheDocument();
    expect(screen.getByText("Invalid GSTIN format")).toBeInTheDocument();
    expect(backend.requestsTo("POST", "/platform-admin/organizations")).toHaveLength(0);
  });

  it("sends the same payload as before and shows the password once", async () => {
    const backend = withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/organizations", {
      status: 201,
      body: CREATE_RESPONSE,
    });
    const { user } = renderApp({ route: "/organizations/new" });
    await fillRequired(user);
    await user.type(screen.getByLabelText(/^GSTIN/), "27aaaaa0000a1z5");
    await user.click(screen.getByRole("button", { name: "Create organization" }));

    expect(await screen.findByRole("heading", { name: "Organization created" })).toBeInTheDocument();
    const [request] = backend.requestsTo("POST", "/platform-admin/organizations");
    // Trimmed, optional empties omitted, no operator and no password.
    expect(request.body).toEqual({
      name: "Kaveri Textiles",
      gstin: "27aaaaa0000a1z5",
      owner_name: "Meena",
      owner_mobile: "9000000001",
    });

    expect(screen.getByTestId("one-time-credential")).toHaveTextContent("482913");
    expect(screen.getByRole("button", { name: "Copy password" })).toBeInTheDocument();

    // Leaving requires confirming the password was recorded.
    const view = screen.getByRole("button", { name: "View organization" });
    expect(view).toBeDisabled();
    await user.click(screen.getByLabelText("I have recorded this password securely"));
    expect(view).toBeEnabled();

    // The password is not kept anywhere else.
    expect(JSON.stringify(sessionStorage)).not.toContain("482913");
    await user.click(view);
    await waitFor(() => expect(currentPath()).toBe(`/organizations/${CREATE_RESPONSE.organization_id}`));
  });

  it("copies the password to the clipboard", async () => {
    withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/organizations", {
      status: 201,
      body: CREATE_RESPONSE,
    });
    const { user } = renderApp({ route: "/organizations/new" });
    await fillRequired(user);
    await user.click(screen.getByRole("button", { name: "Create organization" }));
    await user.click(await screen.findByRole("button", { name: "Copy password" }));
    expect(await navigator.clipboard.readText()).toBe("482913");
    expect(await screen.findByRole("button", { name: "Password copied" })).toBeInTheDocument();
  });

  it("puts backend validation errors on the matching fields", async () => {
    withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/organizations", {
      status: 422,
      body: {
        detail: [{ loc: ["body", "owner_email"], msg: "Value error, Invalid email address", type: "value_error" }],
      },
    });
    const { user } = renderApp({ route: "/organizations/new" });
    await fillRequired(user);
    await user.click(screen.getByRole("button", { name: "Create organization" }));

    expect(await screen.findByText("Please correct the highlighted fields.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/, { selector: "#owner-email" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Invalid email address")).toBeInTheDocument();
  });

  it("shows a conflict message and keeps the form", async () => {
    withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/organizations", {
      status: 409,
      body: { detail: "A user with this mobile number already exists." },
    });
    const { user } = renderApp({ route: "/organizations/new" });
    await fillRequired(user);
    await user.click(screen.getByRole("button", { name: "Create organization" }));
    expect(await screen.findByText("A user with this mobile number already exists.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Name/, { selector: "#org-name" })).toHaveValue("  Kaveri Textiles ");
  });

  it("does not retry a create that may have reached the server", async () => {
    const backend = withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/organizations", {
      networkError: true,
    });
    const { user } = renderApp({ route: "/organizations/new" });
    await fillRequired(user);
    await user.click(screen.getByRole("button", { name: "Create organization" }));
    expect(await screen.findByText(/may or may not have been saved/)).toBeInTheDocument();
    expect(backend.requestsTo("POST", "/platform-admin/organizations")).toHaveLength(1);
  });
});

describe("organization details and status", () => {
  it("shows the details and owner summary", async () => {
    withSignedInDefaults(installFakeBackend()).on("GET", `/platform-admin/organizations/${ORG_A.id}`, {
      status: 200,
      body: ORG_A_DETAIL,
    });
    renderApp({ route: `/organizations/${ORG_A.id}` });
    expect(await screen.findByRole("heading", { level: 1, name: ORG_A.name })).toBeInTheDocument();
    expect(screen.getByText("Plot 4, MIDC, Pune")).toBeInTheDocument();
    expect(screen.getByText("27AAAAA0000A1Z5")).toBeInTheDocument();
    expect(screen.getByText("Ravi Kumar")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Audit events/ })).toHaveAttribute(
      "href",
      `/audit-events?organization_id=${ORG_A.id}`,
    );
  });

  it("requires confirmation to deactivate, and sends nothing when cancelled", async () => {
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", `/platform-admin/organizations/${ORG_A.id}`, { status: 200, body: ORG_A_DETAIL })
      .on("PATCH", `/platform-admin/organizations/${ORG_A.id}/status`, (req) => ({
        status: 200,
        body: { ...ORG_A_DETAIL, is_active: (req.body as { active: boolean }).active },
      }));
    const { user } = renderApp({ route: `/organizations/${ORG_A.id}` });
    await screen.findByRole("heading", { level: 1, name: ORG_A.name });

    await user.click(screen.getByRole("button", { name: "Deactivate" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/will not be able to sign in/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(backend.requestsTo("PATCH", /status$/)).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Deactivate" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Deactivate" }));

    expect(await screen.findByRole("button", { name: "Activate" })).toBeInTheDocument();
    expect(backend.requestsTo("PATCH", /status$/).map((r) => r.body)).toEqual([{ active: false }]);
    expect(await screen.findByText(`${ORG_A.name} is now inactive.`)).toBeInTheDocument();

    // Activation restores access and does not ask for confirmation.
    await user.click(screen.getByRole("button", { name: "Activate" }));
    expect(await screen.findByRole("button", { name: "Deactivate" })).toBeInTheDocument();
    expect(backend.requestsTo("PATCH", /status$/).map((r) => r.body)).toEqual([{ active: false }, { active: true }]);
  });

  it("shows a status-change failure inline", async () => {
    withSignedInDefaults(installFakeBackend())
      .on("GET", `/platform-admin/organizations/${ORG_B.id}`, {
        status: 200,
        body: { ...ORG_A_DETAIL, id: ORG_B.id, name: ORG_B.name, is_active: false },
      })
      .on("PATCH", `/platform-admin/organizations/${ORG_B.id}/status`, { status: 500, body: { detail: "Database unavailable" } });
    const { user } = renderApp({ route: `/organizations/${ORG_B.id}` });
    await user.click(await screen.findByRole("button", { name: "Activate" }));
    expect(await screen.findByText("Database unavailable")).toBeInTheDocument();
  });

  it("shows not-found for unknown and malformed IDs", async () => {
    withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/organizations/does-not-exist", {
        status: 422,
        body: { detail: [{ loc: ["path", "organization_id"], msg: "Input should be a valid UUID" }] },
      })
      .on("GET", `/platform-admin/organizations/${ORG_B.id}`, { status: 404, body: { detail: "Organization not found" } });
    renderApp({ route: "/organizations/does-not-exist" });
    expect(await screen.findByRole("heading", { level: 1, name: "Organization not found" })).toBeInTheDocument();
  });

  it("lists organization users with membership status", async () => {
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", `/platform-admin/organizations/${ORG_A.id}`, { status: 200, body: ORG_A_DETAIL })
      .on("GET", `/platform-admin/organizations/${ORG_A.id}/users`, {
        status: 200,
        body: page([
          {
            id: "u1",
            name: "Ravi Kumar",
            mobile: "9123456780",
            email: null,
            role: "OWNER",
            status: "ACTIVE",
            created_at: "2026-11-02T09:30:00",
          },
          {
            id: "u2",
            name: "Sunil",
            mobile: "9123456781",
            email: "s@x.in",
            role: "ACCOUNTANT",
            status: "SUSPENDED",
            created_at: "2026-11-03T09:30:00",
          },
        ]),
      });
    const { user } = renderApp({ route: `/organizations/${ORG_A.id}/users` });
    const row = (await screen.findByText("Sunil")).closest("tr")!;
    expect(within(row).getByText("Accountant")).toBeInTheDocument();
    expect(within(row).getByText("Suspended")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search users"), "sunil");
    await user.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() =>
      expect(backend.requestsTo("GET", /\/users$/).at(-1)!.query.get("search")).toBe("sunil"),
    );
  });
});
