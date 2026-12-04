import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ApiError, errorMessage, setUnauthorizedHandler } from "../api/client";
import { readTokenExpiry } from "../lib/jwt";
import { fetchMe, login as loginRequest } from "./platformStaffApi";

// sessionStorage, not localStorage: a Platform Staff session must not
// outlive the tab (ADR-0003). Only the short-lived access token is stored,
// never a password. The backend issues no refresh token.
export const TOKEN_STORAGE_KEY = "nityagati_admin_platform_staff_token";

export interface PlatformStaffIdentity {
  id: string;
  email: string;
  name: string;
}

/**
 * - loading: a stored token is being validated with GET /auth/me.
 * - authenticated: the backend accepted the token.
 * - unauthenticated: no token, or the backend rejected it (401).
 * - error: the token could not be checked (network failure or 5xx). The
 *   token is kept, because the session may still be valid.
 */
export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

/** Why the user was last signed out, so the login page can explain it. */
export type SignOutReason = "expired" | null;

interface SessionState {
  status: AuthStatus;
  staff: PlatformStaffIdentity | null;
  token: string | null;
  sessionError: string | null;
}

interface AuthContextValue extends SessionState {
  signOutReason: SignOutReason;
  expiresAt: Date | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  retrySession: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SIGNED_OUT: SessionState = { status: "unauthenticated", staff: null, token: null, sessionError: null };

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function initialState(): SessionState {
  return readStoredToken() ? { ...SIGNED_OUT, status: "loading" } : SIGNED_OUT;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<SessionState>(initialState);
  const [signOutReason, setSignOutReason] = useState<SignOutReason>(null);

  // The token the current session is using, readable from the 401 handler
  // without re-registering it on every change.
  const activeTokenRef = useRef<string | null>(null);
  // Ignores results of superseded session checks (StrictMode double effects,
  // repeated retries).
  const checkIdRef = useRef(0);

  const clearSession = useCallback(
    (reason: SignOutReason) => {
      checkIdRef.current += 1;
      activeTokenRef.current = null;
      try {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // Storage unavailable: nothing to remove.
      }
      // Never let one session's cached organization/staff data be shown to
      // the next person who signs in on this tab.
      queryClient.clear();
      setSession(SIGNED_OUT);
      setSignOutReason(reason);
    },
    [queryClient],
  );

  // Registered before the session check below runs, so a 401 from that
  // check is handled too.
  useEffect(() => {
    setUnauthorizedHandler((rejectedToken) => {
      const current = activeTokenRef.current ?? readStoredToken();
      if (rejectedToken === current) {
        clearSession("expired");
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const verifySession = useCallback(() => {
    const storedToken = readStoredToken();
    if (!storedToken) {
      setSession(SIGNED_OUT);
      return;
    }

    const checkId = ++checkIdRef.current;
    setSession({ ...SIGNED_OUT, status: "loading" });

    // A stored token is only a claim: it may have expired or belong to an
    // account deactivated since. Validate it before trusting it.
    fetchMe(storedToken)
      .then((me) => {
        if (checkId !== checkIdRef.current) return;
        activeTokenRef.current = storedToken;
        setSession({
          status: "authenticated",
          token: storedToken,
          staff: { id: me.platform_staff_id, email: me.email, name: me.name },
          sessionError: null,
        });
      })
      .catch((error: unknown) => {
        if (checkId !== checkIdRef.current) return;
        if (error instanceof ApiError && error.status === 401) {
          clearSession("expired");
          return;
        }
        // Temporary failure: keep the stored token so a retry can succeed.
        setSession({
          ...SIGNED_OUT,
          status: "error",
          sessionError: errorMessage(error, "Your session could not be checked. Please try again."),
        });
      });
  }, [clearSession]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await loginRequest(email, password);
      checkIdRef.current += 1;
      queryClient.clear();
      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, response.access_token);
      } catch {
        // Storage unavailable: the session lasts until the page reloads.
      }
      activeTokenRef.current = response.access_token;
      setSignOutReason(null);
      setSession({
        status: "authenticated",
        token: response.access_token,
        staff: {
          id: response.platform_staff.id,
          email: response.platform_staff.email,
          name: response.platform_staff.name,
        },
        sessionError: null,
      });
    },
    [queryClient],
  );

  const logout = useCallback(() => clearSession(null), [clearSession]);

  const expiresAt = useMemo(() => readTokenExpiry(session.token), [session.token]);

  const value = useMemo<AuthContextValue>(
    () => ({ ...session, signOutReason, expiresAt, login, logout, retrySession: verifySession }),
    [session, signOutReason, expiresAt, login, logout, verifySession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
