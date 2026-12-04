import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { requireToken } from "../api/session";
import { useAuth } from "../auth/AuthContext";
import { fetchAuditEvents, type ListAuditEventsParams } from "./auditEventsApi";

export const auditKeys = {
  all: ["audit-events"] as const,
  list: (params: ListAuditEventsParams) => ["audit-events", "list", params] as const,
};

export function useAuditEvents(params: ListAuditEventsParams, options: { enabled?: boolean } = {}) {
  const { token } = useAuth();
  return useQuery({
    queryKey: auditKeys.list(params),
    queryFn: () => fetchAuditEvents(requireToken(token), params),
    enabled: Boolean(token) && options.enabled !== false,
    placeholderData: keepPreviousData,
  });
}
