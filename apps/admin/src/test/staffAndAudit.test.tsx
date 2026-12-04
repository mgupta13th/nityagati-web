import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { installFakeBackend, ORG_A, page, STAFF_ME, withSignedInDefaults } from "./fakeBackend";
import { currentPath, renderApp } from "./renderApp";

const SELF = {
  id: STAFF_ME.platform_staff_id,
  name: STAFF_ME.name,
  email: STAFF_ME.email,
  is_active: true,
  created_at: "2026-09-01T10:00:00",
};
const OTHER = {
  id: "22222222-2222-4222-8222-222222222222",
  name: "Vikram Shah",
  email: "vikram@nityagati.com",
  is_active: true,
  created_at: "2026-10-01T10:00:00",
};

describe("platform staff", () => {
  it("protects the signed-in account from self-deactivation", async () => {
    withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/staff", {
      status: 200,
      body: page([SELF, OTHER]),
    });
    renderApp({ route: "/staff" });
    const table = await screen.findByRole("table");
    const selfRow = within(table).getByText(STAFF_ME.email).closest("tr")!;
    expect(within(selfRow).getByText("You")).toBeInTheDocument();
    expect(within(selfRow).getByRole("button", { name: `Deactivate ${STAFF_ME.email}` })).toBeDisabled();
    const otherRow = within(table).getByText(OTHER.email).closest("tr")!;
    expect(within(otherRow).getByRole("button", { name: `Deactivate ${OTHER.email}` })).toBeEnabled();
  });

  it("deactivates another account after confirmation and refreshes the list", async () => {
    let other = { ...OTHER };
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/staff", () => ({ status: 200, body: page([SELF, other]) }))
      .on("PATCH", `/platform-admin/staff/${OTHER.id}/status`, (req) => {
        other = { ...other, is_active: (req.body as { active: boolean }).active };
        return { status: 200, body: { id: other.id, name: other.name, email: other.email, is_active: other.is_active } };
      });
    const { user } = renderApp({ route: "/staff" });
    await user.click(await screen.findByRole("button", { name: `Deactivate ${OTHER.email}` }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Deactivate" }));

    expect(await screen.findByRole("button", { name: `Activate ${OTHER.email}` })).toBeInTheDocument();
    expect(backend.requestsTo("PATCH", /status$/).map((r) => r.body)).toEqual([{ active: false }]);
  });

  it("shows the backend's reason when a status change is refused", async () => {
    withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/staff", { status: 200, body: page([SELF, OTHER]) })
      .on("PATCH", `/platform-admin/staff/${OTHER.id}/status`, {
        status: 409,
        body: { detail: "Platform staff accounts cannot deactivate themselves." },
      });
    const { user } = renderApp({ route: "/staff" });
    await user.click(await screen.findByRole("button", { name: `Deactivate ${OTHER.email}` }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Deactivate" }));
    expect(await screen.findByText("Platform staff accounts cannot deactivate themselves.")).toBeInTheDocument();
  });

  it("creates an account and shows its password once", async () => {
    const backend = withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/staff", {
      status: 201,
      body: { id: OTHER.id, name: "Vikram Shah", email: "vikram@nityagati.com", generated_password: "Xq7r2Lm9Pz4Tn8Kd3Wv5" },
    });
    const { user } = renderApp({ route: "/staff/new" });
    await user.type(await screen.findByLabelText(/^Name/), " Vikram Shah ");
    await user.type(screen.getByLabelText(/^Email/), "vikram@nityagati.com");
    await user.click(screen.getByRole("button", { name: "Create staff account" }));

    expect(await screen.findByTestId("one-time-credential")).toHaveTextContent("Xq7r2Lm9Pz4Tn8Kd3Wv5");
    expect(backend.requestsTo("POST", "/platform-admin/staff")[0].body).toEqual({
      name: "Vikram Shah",
      email: "vikram@nityagati.com",
    });
    // The notification never repeats the password.
    expect(screen.getByText("vikram@nityagati.com can now sign in.")).toBeInTheDocument();
    expect(screen.getAllByText(/Xq7r2Lm9Pz4Tn8Kd3Wv5/)).toHaveLength(1);

    const back = screen.getByRole("button", { name: "Back to Platform Staff" });
    expect(back).toBeDisabled();
    await user.click(screen.getByLabelText("I have recorded this password securely"));
    await user.click(back);
    await waitFor(() => expect(currentPath()).toBe("/staff"));
  });

  it("rejects an invalid email before sending", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    const { user } = renderApp({ route: "/staff/new" });
    await user.type(await screen.findByLabelText(/^Name/), "V");
    await user.type(screen.getByLabelText(/^Email/), "vikram@");
    await user.click(screen.getByRole("button", { name: "Create staff account" }));
    expect(await screen.findByText("Invalid email address")).toBeInTheDocument();
    expect(backend.requestsTo("POST", "/platform-admin/staff")).toHaveLength(0);
  });
});

const EVENTS = [
  {
    id: "e1",
    event_type: "ORGANIZATION_STATUS_CHANGED",
    actor_email: "asha@nityagati.com",
    organization_id: ORG_A.id,
    target_type: "ORGANIZATION",
    target_id: ORG_A.id,
    event_metadata: { organization_name: ORG_A.name, old_status: "ACTIVE", new_status: "INACTIVE" },
    created_at: "2026-12-03T18:11:40",
  },
  {
    id: "e2",
    event_type: "PLATFORM_STAFF_ACCOUNT_STATUS_CHANGED",
    actor_email: "asha@nityagati.com",
    organization_id: null,
    target_type: "PLATFORM_STAFF",
    target_id: OTHER.id,
    event_metadata: { email: OTHER.email, active: true },
    created_at: "2026-12-03T17:00:00",
  },
];

describe("audit logs", () => {
  it("shows readable events with summaries and details", async () => {
    withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/audit-events", {
      status: 200,
      body: page(EVENTS),
    });
    const { user } = renderApp({ route: "/audit-events" });

    const summary = await screen.findByText(`${ORG_A.name}: Active → Inactive`);
    const row = summary.closest("tr")!;
    expect(within(row).getByText("Organization status changed")).toBeInTheDocument();
    // 18:11:40 UTC shown in the viewer's zone (tests run in the machine's zone).
    expect(within(row).getByText(/3 Dec 2026/)).toBeInTheDocument();
    expect(screen.getByText(`${OTHER.email}: activated`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: ORG_A.name })).toHaveAttribute("href", `/organizations/${ORG_A.id}`);

    await user.click(screen.getByRole("button", { name: "View details of Organization status changed event" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("old_status")).toBeInTheDocument();
    expect(within(dialog).getByText("INACTIVE")).toBeInTheDocument();
  });

  it("applies filters as request parameters and keeps them in the URL", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    const { user } = renderApp({ route: "/audit-events" });
    await screen.findByText("No audit events yet");

    await user.click(screen.getByRole("combobox", { name: "Event type" }));
    await user.click(await screen.findByRole("option", { name: "Organization status changed" }));
    await user.type(screen.getByLabelText("Actor email"), " Asha@Nityagati.com ");
    await user.type(screen.getByLabelText("Organization ID"), ORG_A.id);
    await user.click(screen.getByRole("button", { name: "Apply filters" }));

    await waitFor(() => {
      const last = backend.requestsTo("GET", "/platform-admin/audit-events").at(-1)!;
      expect(last.query.get("event_type")).toBe("ORGANIZATION_STATUS_CHANGED");
      expect(last.query.get("actor_email")).toBe("Asha@Nityagati.com");
      expect(last.query.get("organization_id")).toBe(ORG_A.id);
      expect(last.query.get("page")).toBe("1");
    });
    expect(currentPath()).toContain("event_type=ORGANIZATION_STATUS_CHANGED");
    expect(await screen.findByText("No events match these filters")).toBeInTheDocument();
  });

  it("rejects an incomplete organization ID without calling the backend", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    const { user } = renderApp({ route: "/audit-events" });
    await screen.findByText("No audit events yet");
    const before = backend.requestsTo("GET", "/platform-admin/audit-events").length;

    await user.type(screen.getByLabelText("Organization ID"), "aaaa-123");
    await user.click(screen.getByRole("button", { name: "Apply filters" }));
    expect(await screen.findByText(/Enter a complete organization ID/)).toBeInTheDocument();
    expect(backend.requestsTo("GET", "/platform-admin/audit-events")).toHaveLength(before);
  });

  it("does not send an invalid organization ID from a link", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    renderApp({ route: "/audit-events?organization_id=nope" });
    expect(await screen.findByText("Invalid organization ID")).toBeInTheDocument();
    expect(backend.requestsTo("GET", "/platform-admin/audit-events")).toHaveLength(0);
  });

  it("opens filtered by organization from the organization page link", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    renderApp({ route: `/audit-events?organization_id=${ORG_A.id}` });
    await screen.findByText("No events match these filters");
    expect(backend.requestsTo("GET", "/platform-admin/audit-events")[0].query.get("organization_id")).toBe(ORG_A.id);
    expect(screen.getByLabelText("Organization ID")).toHaveValue(ORG_A.id);
  });
});

describe("overview", () => {
  it("shows real totals and the latest five events from existing endpoints", async () => {
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/organizations", { status: 200, body: page([ORG_A], { total: 1234, size: 1 }) })
      .on("GET", "/platform-admin/staff", { status: 200, body: page([SELF], { total: 3, size: 1 }) })
      .on("GET", "/platform-admin/audit-events", { status: 200, body: page(EVENTS, { total: 2, size: 5 }) });
    renderApp({ route: "/" });

    expect(await screen.findByTestId("stat-Organizations")).toHaveTextContent("1,234");
    expect(await screen.findByTestId("stat-Platform Staff")).toHaveTextContent("3");
    expect(await screen.findByText(`${ORG_A.name}: Active → Inactive`)).toBeInTheDocument();

    expect(backend.requestsTo("GET", "/platform-admin/organizations")[0].query.get("size")).toBe("1");
    expect(backend.requestsTo("GET", "/platform-admin/staff")[0].query.get("size")).toBe("1");
    const audit = backend.requestsTo("GET", "/platform-admin/audit-events")[0];
    expect(audit.query.get("size")).toBe("5");
    expect(audit.query.get("page")).toBe("1");
  });

  it("isolates a failing panel", async () => {
    withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/staff", {
      status: 500,
      body: { detail: "Staff service unavailable" },
    });
    renderApp({ route: "/" });
    expect(await screen.findByText("Staff service unavailable")).toBeInTheDocument();
    expect(await screen.findByTestId("stat-Organizations")).toHaveTextContent("0");
  });
});
