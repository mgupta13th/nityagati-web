import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { sessionKey, useSession } from "../session/session";

// The two reads every page of the shell needs. Organization context always
// comes from the token and the live membership, never from the client
// (ADR-0009 §6.3), so neither request carries an organization ID. Both are
// keyed by the session, so another session never sees this one's data.

/** The signed-in user's effective permissions (GET /permissions/me). */
export function usePermissions() {
  const session = useSession();
  return useQuery({
    queryKey: [...sessionKey(session), "permissions", "me"],
    queryFn: () => api.get("/permissions/me", { token: session.token }),
  });
}

/** The signed-in user's organization (GET /organization). */
export function useOrganization() {
  const session = useSession();
  return useQuery({
    queryKey: [...sessionKey(session), "organization"],
    queryFn: () => api.get("/organization", { token: session.token }),
  });
}
