import { createContext, useContext, type ReactNode } from "react";

// The session interface the application shell needs (WEB-007 sprint F4).
//
// Sprint F3 provides the real session: sign-in through the Web ERP sign-in
// route, the token in sessionStorage under `nityagati_erp_customer_token`
// (O14), validation with GET /auth/me on load, and sign-out on a 401 or on a
// session-ending 403 (O18). Until then nothing in the running app creates a
// session, so the shell is never shown; tests provide a fake one.
//
// Cached data belongs to one session. Queries are keyed by `Session.id`
// (sessionKey below), so a new session never reuses another's data, and F3
// must also clear the query cache on sign-out, as the Console does
// (apps/admin/src/auth/AuthContext.tsx).

export interface SessionUser {
  name: string;
  /** OWNER, ADMIN, MANAGER, ACCOUNTANT or SUPERVISOR (the backend decides). */
  role: string;
}

export interface Session {
  /**
   * A random identifier for this sign-in, created by the client (F3:
   * crypto.randomUUID()) and never sent anywhere. It scopes cached data.
   */
  id: string;
  /** The Web ERP bearer token. Never logged or shown. */
  token: string;
  user: SessionUser;
}

export interface SessionState {
  /** The signed-in session, or null when signed out. */
  session: Session | null;
  /** Ends the session. */
  signOut: () => void;
}

const SIGNED_OUT: SessionState = { session: null, signOut: () => {} };

const SessionContext = createContext<SessionState>(SIGNED_OUT);

/** Provides the session. With no value, the app is signed out. */
export function SessionProvider({ value = SIGNED_OUT, children }: { value?: SessionState; children: ReactNode }) {
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSessionState(): SessionState {
  return useContext(SessionContext);
}

/** The current session, for components that only render when signed in. */
export function useSession(): Session {
  const { session } = useContext(SessionContext);
  if (!session) throw new Error("useSession() needs a signed-in session (wrap the page in RequireSession)");
  return session;
}

/** The start of every query key, so cached data can never outlive or cross sessions. */
export function sessionKey(session: Session): readonly ["session", string] {
  return ["session", session.id];
}

/** Renders its children only when signed in; otherwise the fallback. */
export function RequireSession({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const { session } = useContext(SessionContext);
  return session ? <>{children}</> : <>{fallback}</>;
}
