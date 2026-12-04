import { act, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notifications } from "@mantine/notifications";
import { TOKEN_STORAGE_KEY } from "../auth/AuthContext";
import { installFakeBackend, TOKEN, withSignedInDefaults } from "./fakeBackend";
import { currentPath, renderApp } from "./renderApp";

// One-time passwords must not be lost by leaving the page before the user
// has confirmed recording them. These tests drive the real routes.

const PASSWORD = "482913";
const CREATE_RESPONSE = {
  organization_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  organization_name: "Kaveri Textiles",
  owner_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  owner_mobile: "9000000001",
  generated_password: PASSWORD,
};
const STAFF_PASSWORD = "Xq7r2Lm9Pz4Tn8Kd3Wv5";

const DIALOG = "Discard the generated password?";

type App = ReturnType<typeof renderApp>;

afterEach(() => {
  act(() => notifications.clean());
});

function backend() {
  return withSignedInDefaults(installFakeBackend())
    .on("POST", "/platform-admin/organizations", { status: 201, body: CREATE_RESPONSE })
    .on("POST", "/platform-admin/staff", {
      status: 201,
      body: { id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee", name: "Vikram Shah", email: "vikram@nityagati.com", generated_password: STAFF_PASSWORD },
    });
}

/** Creates an organization from the current /organizations/new page and waits for the password. */
async function createOrganization({ user }: App) {
  await user.type(await screen.findByLabelText(/^Name/, { selector: "#org-name" }), "Kaveri Textiles");
  await user.type(screen.getByLabelText(/^Name/, { selector: "#owner-name" }), "Meena");
  await user.type(screen.getByLabelText(/^Mobile/, { selector: "#owner-mobile" }), "9000000001");
  await user.click(screen.getByRole("button", { name: "Create organization" }));
  expect(await screen.findByTestId("one-time-credential")).toHaveTextContent(PASSWORD);
}

function sidebar() {
  return within(screen.getByRole("navigation", { name: "Main navigation" }));
}

function main() {
  return within(screen.getByRole("main"));
}

async function answerDialog(user: App["user"], button: "Stay on this page" | "Leave and discard password") {
  const dialog = await screen.findByRole("dialog", { name: DIALOG });
  expect(dialog).toHaveTextContent("It is shown only once and cannot be retrieved later.");
  // The dialog itself never repeats the password.
  expect(dialog).not.toHaveTextContent(PASSWORD);
  await user.click(within(dialog).getByRole("button", { name: button }));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: DIALOG })).not.toBeInTheDocument());
}

async function expectStillOnCredential(path = "/organizations/new") {
  // Give a released navigation time to happen, if it wrongly were released.
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  expect(currentPath()).toBe(path);
  expect(screen.getByTestId("one-time-credential")).toHaveTextContent(PASSWORD);
}

describe("one-time password: leaving the page", () => {
  it("asks before every kind of in-app navigation, and keeps the password on Stay", async () => {
    backend();
    const app = renderApp({ history: ["/organizations", "/organizations/new"] });
    const { user, router } = app;
    await createOrganization(app);

    // Sidebar link.
    await user.click(sidebar().getByRole("link", { name: "Platform Staff" }));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();

    // Breadcrumb.
    await user.click(main().getByRole("link", { name: "Overview" }));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();

    // Header brand link.
    await user.click(screen.getByRole("link", { name: "Nityagati Management Console home" }));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();

    // Account menu link.
    await user.click(screen.getByRole("button", { name: "Account menu" }));
    await user.click(await screen.findByRole("menuitem", { name: "My account" }));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();

    // Programmatic navigation.
    act(() => void router.navigate("/audit-events"));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();

    // Browser Back.
    act(() => void router.navigate(-1));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();
  });

  it("asks before Sign out, and keeps the session on Stay", async () => {
    backend();
    const app = renderApp({ route: "/organizations/new" });
    const { user } = app;
    await createOrganization(app);

    await user.click(screen.getByRole("button", { name: "Account menu" }));
    await user.click(await screen.findByRole("menuitem", { name: "Sign out" }));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe(TOKEN);

    await user.click(screen.getByRole("button", { name: "Account menu" }));
    await user.click(await screen.findByRole("menuitem", { name: "Sign out" }));
    await answerDialog(user, "Leave and discard password");
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(currentPath()).toBe("/login");
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(document.body).not.toHaveTextContent(PASSWORD);
  });

  it("leaves and discards the password when the user confirms", async () => {
    backend();
    const app = renderApp({ route: "/organizations/new" });
    await createOrganization(app);

    await app.user.click(sidebar().getByRole("link", { name: "Organizations" }));
    await answerDialog(app.user, "Leave and discard password");
    expect(await screen.findByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    expect(currentPath()).toBe("/organizations");
    expect(document.body).not.toHaveTextContent(PASSWORD);
  });

  it("holds browser Back and Forward until confirmed", async () => {
    backend();
    // Forward: the page after this one in history is /staff.
    const app = renderApp({ history: ["/organizations", "/organizations/new", "/staff"], historyIndex: 1 });
    const { user, router } = app;
    await createOrganization(app);

    act(() => void router.navigate(1));
    await answerDialog(user, "Stay on this page");
    await expectStillOnCredential();

    act(() => void router.navigate(-1));
    await answerDialog(user, "Leave and discard password");
    expect(await screen.findByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    expect(currentPath()).toBe("/organizations");
    expect(document.body).not.toHaveTextContent(PASSWORD);
  });

  it("does not ask once the password is marked as recorded", async () => {
    backend();
    const app = renderApp({ route: "/organizations/new" });
    await createOrganization(app);

    await app.user.click(screen.getByLabelText("I have recorded this password securely"));
    await app.user.click(sidebar().getByRole("link", { name: "Platform Staff" }));
    expect(await screen.findByRole("heading", { name: "Platform Staff" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: DIALOG })).not.toBeInTheDocument();
  });

  it("does not ask on pages without a password", async () => {
    backend();
    const { user } = renderApp({ route: "/organizations/new" });
    await user.click(await screen.findByRole("button", { name: "Account menu" }));
    await user.click(await screen.findByRole("menuitem", { name: "Sign out" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: DIALOG })).not.toBeInTheDocument();
  });

  it("protects a new staff account's password the same way", async () => {
    backend();
    const { user } = renderApp({ route: "/staff/new" });
    await user.type(await screen.findByLabelText(/^Name/), "Vikram Shah");
    await user.type(screen.getByLabelText(/^Email/), "vikram@nityagati.com");
    await user.click(screen.getByRole("button", { name: "Create staff account" }));
    expect(await screen.findByTestId("one-time-credential")).toHaveTextContent(STAFF_PASSWORD);

    await user.click(sidebar().getByRole("link", { name: "Organizations" }));
    const dialog = await screen.findByRole("dialog", { name: DIALOG });
    await user.click(within(dialog).getByRole("button", { name: "Stay on this page" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(currentPath()).toBe("/staff/new");
    expect(screen.getByTestId("one-time-credential")).toHaveTextContent(STAFF_PASSWORD);
  });
});

describe("one-time password: memory", () => {
  function cachedMutationData(queryClient: App["queryClient"]) {
    return JSON.stringify(queryClient.getMutationCache().getAll().map((mutation) => mutation.state.data));
  }

  it("keeps the organization password on screen until acknowledged, and drops it from the mutation cache on leaving", async () => {
    backend();
    const app = renderApp({ route: "/organizations/new" });
    await createOrganization(app);

    // Still shown after the default garbage-collection delay of a mutation
    // with gcTime 0 has long passed.
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(screen.getByTestId("one-time-credential")).toHaveTextContent(PASSWORD);

    await app.user.click(screen.getByLabelText("I have recorded this password securely"));
    await app.user.click(screen.getByRole("button", { name: "Back to organizations" }));
    expect(await screen.findByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    await waitFor(() => expect(cachedMutationData(app.queryClient)).not.toContain(PASSWORD));
    expect(app.queryClient.getMutationCache().getAll()).toHaveLength(0);
  });

  it("drops a staff password from the mutation cache on leaving", async () => {
    backend();
    const app = renderApp({ route: "/staff/new" });
    await app.user.type(await screen.findByLabelText(/^Name/), "Vikram Shah");
    await app.user.type(screen.getByLabelText(/^Email/), "vikram@nityagati.com");
    await app.user.click(screen.getByRole("button", { name: "Create staff account" }));
    expect(await screen.findByTestId("one-time-credential")).toHaveTextContent(STAFF_PASSWORD);

    await app.user.click(screen.getByLabelText("I have recorded this password securely"));
    await app.user.click(screen.getByRole("button", { name: "Back to Platform Staff" }));
    expect(await screen.findByRole("heading", { name: "Platform Staff" })).toBeInTheDocument();
    await waitFor(() => expect(app.queryClient.getMutationCache().getAll()).toHaveLength(0));
  });
});

describe("one-time password: copying", () => {
  it("reports a refused clipboard write without revealing the password, and selects it for manual copying", async () => {
    backend();
    const app = renderApp({ route: "/organizations/new" });
    await createOrganization(app);
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new DOMException("Denied", "NotAllowedError"));

    await app.user.click(screen.getByRole("button", { name: "Copy password" }));

    const alert = (await screen.findByText("Could not copy the password")).closest(".mantine-Notification-root")!;
    expect(alert).toHaveTextContent(/copy it with Ctrl\+C/);
    expect(alert).not.toHaveTextContent(PASSWORD);
    // Still visible, selectable, and selected.
    expect(screen.getByTestId("one-time-credential")).toHaveTextContent(PASSWORD);
    expect(window.getSelection()?.toString()).toBe(PASSWORD);
    expect(screen.getByRole("button", { name: "Copy password" })).toBeInTheDocument();
  });

  it("reports a missing clipboard API the same way", async () => {
    backend();
    const app = renderApp({ route: "/organizations/new" });
    await createOrganization(app);
    const original = Object.getOwnPropertyDescriptor(window.navigator, "clipboard");
    Object.defineProperty(window.navigator, "clipboard", { configurable: true, value: undefined });
    try {
      await app.user.click(screen.getByRole("button", { name: "Copy password" }));
      const alert = (await screen.findByText("Could not copy the password")).closest(".mantine-Notification-root")!;
      expect(alert).not.toHaveTextContent(PASSWORD);
      expect(screen.getByTestId("one-time-credential")).toHaveTextContent(PASSWORD);
    } finally {
      if (original) Object.defineProperty(window.navigator, "clipboard", original);
    }
  });
});
