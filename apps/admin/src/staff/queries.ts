import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requireToken } from "../api/session";
import { auditKeys } from "../audit/queries";
import { useAuth } from "../auth/AuthContext";
import { createStaff, fetchStaff, setStaffStatus, type CreateStaffRequest, type ListStaffParams } from "./staffApi";

export const staffKeys = {
  all: ["staff"] as const,
  list: (params: ListStaffParams) => ["staff", "list", params] as const,
};

export function useStaffList(params: ListStaffParams) {
  const { token } = useAuth();
  return useQuery({
    queryKey: staffKeys.list(params),
    queryFn: () => fetchStaff(requireToken(token), params),
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });
}

export function useCreateStaff() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStaffRequest) => createStaff(requireToken(token), data),
    // The response carries the one-time password. Drop it from the mutation
    // cache as soon as the creating page unmounts (default is 5 min).
    gcTime: 0,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.all });
      void queryClient.invalidateQueries({ queryKey: auditKeys.all });
    },
  });
}

export function useSetStaffStatus() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ staffId, active }: { staffId: string; active: boolean }) =>
      setStaffStatus(requireToken(token), staffId, active),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.all });
      void queryClient.invalidateQueries({ queryKey: auditKeys.all });
    },
  });
}
