import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requireToken } from "../api/session";
import { auditKeys } from "../audit/queries";
import { useAuth } from "../auth/AuthContext";
import {
  createOrganization,
  fetchOrganization,
  fetchOrganizations,
  fetchOrganizationUsers,
  setOrganizationStatus,
  type CreateOrganizationRequest,
  type ListOrganizationsParams,
  type ListOrganizationUsersParams,
} from "./organizationsApi";

// TanStack Query wrappers around the unchanged API functions in
// organizationsApi.ts. Request parameters and contracts are exactly those
// functions'.

export const organizationKeys = {
  all: ["organizations"] as const,
  list: (params: ListOrganizationsParams) => ["organizations", "list", params] as const,
  detail: (id: string) => ["organizations", "detail", id] as const,
  users: (id: string, params: ListOrganizationUsersParams) => ["organizations", "users", id, params] as const,
};

export function useOrganizationsList(params: ListOrganizationsParams) {
  const { token } = useAuth();
  return useQuery({
    queryKey: organizationKeys.list(params),
    queryFn: () => fetchOrganizations(requireToken(token), params),
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });
}

export function useOrganization(organizationId: string | undefined) {
  const { token } = useAuth();
  return useQuery({
    queryKey: organizationKeys.detail(organizationId ?? ""),
    queryFn: () => fetchOrganization(requireToken(token), organizationId ?? ""),
    enabled: Boolean(token && organizationId),
  });
}

export function useOrganizationUsers(organizationId: string | undefined, params: ListOrganizationUsersParams) {
  const { token } = useAuth();
  return useQuery({
    queryKey: organizationKeys.users(organizationId ?? "", params),
    queryFn: () => fetchOrganizationUsers(requireToken(token), organizationId ?? "", params),
    enabled: Boolean(token && organizationId),
    placeholderData: keepPreviousData,
  });
}

export function useCreateOrganization() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOrganizationRequest) => createOrganization(requireToken(token), data),
    // The response carries the one-time owner password. Drop it from the
    // mutation cache as soon as the creating page unmounts (default is 5 min).
    gcTime: 0,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.all });
      void queryClient.invalidateQueries({ queryKey: auditKeys.all });
    },
  });
}

export function useSetOrganizationStatus(organizationId: string) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (active: boolean) => setOrganizationStatus(requireToken(token), organizationId, active),
    onSuccess: (updated) => {
      // PATCH returns the same detail shape as GET: no extra round trip.
      queryClient.setQueryData(organizationKeys.detail(organizationId), updated);
      void queryClient.invalidateQueries({ queryKey: ["organizations", "list"] });
      void queryClient.invalidateQueries({ queryKey: auditKeys.all });
    },
  });
}
