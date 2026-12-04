import { act, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TOKEN_STORAGE_KEY } from "../auth/AuthContext";
import { installFakeBackend, page, STAFF_ME, TOKEN, withSignedInDefaults, type RecordedRequest } from "./fakeBackend";
import { currentPath, renderApp } from "./renderApp";

const LOGIN_RESPONSE = {
  access_token: "new-token",
  token_type: "bearer",
  platform_staff: { id: STAFF_ME.platform_staff_id, email: STAFF_ME.email, name: STAFF_ME.name },
};

describe("protected routes and sign-in", () => {
  it("sends a signed-out visitor to /login and returns them to the page they asked for", async () => {
    const backend = withSignedInDefaults(installFakeBackend()).on("POST", "/platform-admin/auth/login", {
      status: 200,
      body: LOGIN_RESPONSE,
    });
    const { user } = renderApp({ route: "/staff?q=asha", signedIn: false });

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(currentPath()).toBe("/login");
    expect(backend.requestsTo("GET", "/platform-admin/staff")).toHaveLength(0);

    await user.type(screen.getByLabelText(/Email/), "asha@nityagati.com");
    await user.type(screen.getByLabelText(/Password/), "correct horse");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("heading", { name: "Platform Staff" })).toBeInTheDocument();
    expect(currentPath()).toBe("/staff?q=asha");
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe("new-token");
    const [login] = backend.requestsTo("POST", "/platform-admin/auth/login");
    expect(login.body).toEqual({ email: "asha@nityagati.com", password: "correct horse" });
    // The password is never stored.
    expect(JSON.stringify(sessionStorage)).not.toContain("correct horse");
    // The protected request carries the new token.
    const staffRequest = backend.requestsTo("GET", "/platform-admin/staff").at(-1)!;
    expect(staffRequest.headers.authorization).toBe("Bearer new-token");
  });

  it("validates the login form before calling the backend", async () => {
    const backend = installFakeBackend();
    const { user } = renderApp({ route: "/login", signedIn: false });
    await user.click(await screen.findByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(backend.requests).toHaveLength(0);
  });

  it("shows a wrong-password 401 as a form error, not a session expiry", async () => {
    installFakeBackend().on("POST", "/platform-admin/auth/login", {
      status: 401,
      body: { detail: "Invalid email or password." },
    });
    const { user } = renderApp({ route: "/login", signedIn: false });
    await user.type(await screen.findByLabelText(/Email/), "asha@nityagati.com");
    await user.type(screen.getByLabelText(/Password/), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
    expect(screen.queryByText(/Your session has ended/)).not.toBeInTheDocument();
    expect(currentPath()).toBe("/login");
  });

  it("validates a stored token with /auth/me before showing the Console", async () => {
    const backend = withSignedInDefaults(installFakeBackend());
    renderApp({ route: "/" });

    expect(await screen.findByRole("heading", { name: "Overview" })).toBeInTheDocument();
    const [me] = backend.requestsTo("GET", "/platform-admin/auth/me");
    expect(me.headers.authorization).toBe(`Bearer ${TOKEN}`);
    expect(screen.getAllByText("Asha Rao").length).toBeGreaterThan(0);
  });

  it("clears a stored token that the backend rejects (401) and explains why", async () => {
    installFakeBackend().on("GET", "/platform-admin/auth/me", {
      status: 401,
      body: { detail: "Invalid or expired platform staff session." },
    });
    renderApp({ route: "/organizations" });

    expect(await screen.findByText("Your session has ended. Please sign in again.")).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(currentPath()).toBe("/login");
  });

  it("keeps the token when the session check fails temporarily (network), and recovers on retry", async () => {
    let calls = 0;
    const backend = withSignedInDefaults(installFakeBackend()).on("GET", "/platform-admin/auth/me", () =>
      ++calls === 1 ? { networkError: true } : { status: 200, body: STAFF_ME },
    );
    const { user } = renderApp({ route: "/organizations" });

    expect(await screen.findByText("Unable to check your session")).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe(TOKEN);
    expect(currentPath()).toBe("/organizations");

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    expect(backend.requestsTo("GET", "/platform-admin/auth/me")).toHaveLength(2);
  });

  it("keeps the token when the backend returns 5xx during the session check", async () => {
    installFakeBackend().on("GET", "/platform-admin/auth/me", {
      status: 503,
      body: { detail: "Platform staff authentication is not configured on this deployment." },
    });
    renderApp({ route: "/" });

    expect(
      await screen.findByText("Platform staff authentication is not configured on this deployment."),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe(TOKEN);
  });

  it("signs out on a 401 during use and returns to the same page after signing in again", async () => {
    let expired = false;
    withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/staff", () =>
        expired
          ? { status: 401, body: { detail: "Invalid or expired platform staff session." } }
          : { status: 200, body: page([]) },
      )
      .on("POST", "/platform-admin/auth/login", { status: 200, body: LOGIN_RESPONSE });
    const { user } = renderApp({ route: "/" });
    expect(await screen.findByRole("heading", { name: "Overview" })).toBeInTheDocument();

    expired = true;
    await user.click(screen.getByRole("link", { name: "Platform Staff" }));

    expect(await screen.findByText("Your session has ended. Please sign in again.")).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();

    expired = false;
    await user.type(screen.getByLabelText(/Email/), "asha@nityagati.com");
    await user.type(screen.getByLabelText(/Password/), "pw");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("heading", { name: "Platform Staff" })).toBeInTheDocument();
  });

  it("does not keep the session after an explicit sign-out", async () => {
    withSignedInDefaults(installFakeBackend());
    const { user } = renderApp({ route: "/account" });
    expect(await screen.findByRole("heading", { name: "My account" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(screen.queryByText(/Your session has ended/)).not.toBeInTheDocument();
  });

  it("never redirects outside the app after sign-in", async () => {
    const { safeRedirectTarget } = await import("../auth/LoginPage");
    expect(safeRedirectTarget({ from: "/staff?page=2" })).toBe("/staff?page=2");
    expect(safeRedirectTarget({ from: "//evil.example" })).toBe("/");
    expect(safeRedirectTarget({ from: "https://evil.example" })).toBe("/");
    expect(safeRedirectTarget({ from: "/login" })).toBe("/");
    expect(safeRedirectTarget(null)).toBe("/");
    await waitFor(() => expect(true).toBe(true));
  });
});

// Session races: a 401 only ends the session whose token it rejected, and
// several 401s for that session end it exactly once.
describe("session races", () => {
  const EXPIRED = { status: 401, body: { detail: "Invalid or expired platform staff session." } };
  const ENDED = "Your session has ended. Please sign in again.";

  /** A response the test releases when it chooses. */
  function gate() {
    let release!: () => void;
    const opened = new Promise<void>((resolve) => {
      release = resolve;
    });
    return { opened, release };
  }

  const usesOldToken = (request: RecordedRequest) => request.headers.authorization === `Bearer ${TOKEN}`;

  /** Lets any pending responses and their handlers run. */
  async function settle() {
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  }

  async function signIn(user: ReturnType<typeof renderApp>["user"]) {
    await user.type(await screen.findByLabelText(/Email/), "asha@nityagati.com");
    await user.type(screen.getByLabelText(/Password/), "pw");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
  }

  it("ignores a late 401 for the previous token after the user signs in again", async () => {
    const held = gate();
    let lateResponseSent = false;
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/organizations", async (request) => {
        if (!usesOldToken(request)) return { status: 200, body: page([]) };
        await held.opened;
        lateResponseSent = true;
        return EXPIRED;
      })
      .on("POST", "/platform-admin/auth/login", { status: 200, body: LOGIN_RESPONSE });
    const { user } = renderApp({ route: "/organizations" });
    await waitFor(() => expect(backend.requestsTo("GET", "/platform-admin/organizations")).toHaveLength(1));

    // Sign out while that request is still in flight, then sign in again.
    await user.click(screen.getByRole("button", { name: "Account menu" }));
    await user.click(await screen.findByRole("menuitem", { name: "Sign out" }));
    await signIn(user);
    expect(await screen.findByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    await waitFor(() =>
      expect(backend.requestsTo("GET", "/platform-admin/organizations").at(-1)!.headers.authorization).toBe(
        "Bearer new-token",
      ),
    );

    // The old token's request is rejected only now.
    held.release();
    await waitFor(() => expect(lateResponseSent).toBe(true));
    await settle();

    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe("new-token");
    expect(currentPath()).toBe("/organizations");
    expect(screen.getByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    expect(screen.queryByText(ENDED)).not.toBeInTheDocument();
  });

  it("ends the session once when several requests are rejected at the same time", async () => {
    const held = gate();
    let rejected = 0;
    const rejectOldToken = async (request: RecordedRequest) => {
      if (!usesOldToken(request)) return { status: 200, body: page([]) };
      await held.opened;
      rejected += 1;
      return EXPIRED;
    };
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/organizations", rejectOldToken)
      .on("GET", "/platform-admin/staff", rejectOldToken)
      .on("GET", "/platform-admin/audit-events", rejectOldToken)
      .on("POST", "/platform-admin/auth/login", { status: 200, body: LOGIN_RESPONSE });
    const { user, queryClient } = renderApp({ route: "/" });
    const clearCache = vi.spyOn(queryClient, "clear");

    // The Overview sends three requests at once.
    await waitFor(() => {
      expect(backend.requestsTo("GET", "/platform-admin/organizations")).toHaveLength(1);
      expect(backend.requestsTo("GET", "/platform-admin/staff")).toHaveLength(1);
      expect(backend.requestsTo("GET", "/platform-admin/audit-events")).toHaveLength(1);
    });
    held.release();

    expect(await screen.findByText(ENDED)).toBeInTheDocument();
    await waitFor(() => expect(rejected).toBe(3));
    await settle();
    expect(clearCache).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText(ENDED)).toHaveLength(1);
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(currentPath()).toBe("/login");

    // The next session is unaffected.
    await signIn(user);
    expect(await screen.findByRole("heading", { name: "Overview" })).toBeInTheDocument();
    await settle();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe("new-token");
    expect(screen.getByRole("heading", { name: "Overview" })).toBeInTheDocument();
    expect(screen.queryByText(ENDED)).not.toBeInTheDocument();
  });

  it("ends the session once on a 401 during the initial stored-session check, and lets the next one start", async () => {
    const held = gate();
    const backend = withSignedInDefaults(installFakeBackend())
      .on("GET", "/platform-admin/auth/me", async (request) => {
        if (!usesOldToken(request)) return { status: 200, body: STAFF_ME };
        await held.opened;
        return EXPIRED;
      })
      .on("POST", "/platform-admin/auth/login", { status: 200, body: LOGIN_RESPONSE });
    const { user, queryClient } = renderApp({ route: "/staff" });
    const clearCache = vi.spyOn(queryClient, "clear");

    expect(await screen.findByText("Checking your session...")).toBeInTheDocument();
    // Nothing protected is requested with an unchecked token.
    expect(backend.requestsTo("GET", "/platform-admin/staff")).toHaveLength(0);

    held.release();
    expect(await screen.findByText(ENDED)).toBeInTheDocument();
    await settle();
    // The client's 401 handler and the check's own error path both see this
    // 401; the session is cleared only once.
    expect(clearCache).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(currentPath()).toBe("/login");
    expect(backend.requestsTo("GET", "/platform-admin/staff")).toHaveLength(0);

    // The rejected check cannot end the session that follows it.
    await signIn(user);
    expect(await screen.findByRole("heading", { name: "Platform Staff" })).toBeInTheDocument();
    await settle();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe("new-token");
    expect(currentPath()).toBe("/staff");
    expect(screen.queryByText(ENDED)).not.toBeInTheDocument();
  });
});
