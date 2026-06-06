"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createStaffInvitation,
  getStaff,
  getStaffInvitations,
  resendStaffInvitation,
  revokeStaffInvitation,
} from "@/features/staff/api";
import type { StaffInvitationPayload } from "@/features/staff/types";
import { queryKeys } from "@/lib/constants/query-keys";

export function useStaffQuery() {
  return useQuery({
    queryKey: queryKeys.staff.active,
    queryFn: getStaff,
  });
}

export function useStaffInvitationsQuery() {
  return useQuery({
    queryKey: queryKeys.staff.invitations,
    queryFn: getStaffInvitations,
  });
}

export function useCreateStaffInvitationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StaffInvitationPayload) => createStaffInvitation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.invitations });
    },
  });
}

export function useResendStaffInvitationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => resendStaffInvitation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.invitations });
    },
  });
}

export function useRevokeStaffInvitationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => revokeStaffInvitation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.invitations });
    },
  });
}
