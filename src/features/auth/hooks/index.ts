"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ChangePassword,
  acceptStaffInvitation,
  getProfile,
  login,
  register,
  resendRegistrationOtp,
  startRegistration,
  validateStaffInvitation,
  verifyRegistrationOtp,
} from "@/features/auth/api";
import { useAuthStore } from "@/features/auth/store/auth-store";
import type {
  AcceptStaffInvitationPayload,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  RegisterResendOtpPayload,
  RegisterVerifyOtpPayload,
} from "@/features/auth/types";
import { queryKeys } from "@/lib/constants/query-keys";
import { saveAuthToken } from "@/lib/utils/auth";

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: async (result, variables) => {
      saveAuthToken(result.token, variables.remember ? "local" : "session");
      setSession({ token: result.token, user: result.user });

      const profile = await queryClient.fetchQuery({
        queryKey: queryKeys.auth.profile,
        queryFn: getProfile,
      });

      setSession({ token: result.token, user: profile });
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
  });
}

export function useStartRegistrationMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => startRegistration(payload),
  });
}

export function useVerifyRegistrationOtpMutation() {
  return useMutation({
    mutationFn: (payload: RegisterVerifyOtpPayload) => verifyRegistrationOtp(payload),
  });
}

export function useResendRegistrationOtpMutation() {
  return useMutation({
    mutationFn: (payload: RegisterResendOtpPayload) => resendRegistrationOtp(payload),
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => ChangePassword(payload),
  });
}

export function useProfileQuery(enabled = true) {
  const token = useAuthStore((state) => state.token);

  return useQuery({
    queryKey: queryKeys.auth.profile,
    queryFn: getProfile,
    enabled: enabled && Boolean(token),
    staleTime: 60_000,
  });
}

export function useValidateStaffInvitationQuery(token: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.staffInvitation(token),
    queryFn: () => validateStaffInvitation(token),
    enabled: enabled && Boolean(token),
    retry: false,
  });
}

export function useAcceptStaffInvitationMutation() {
  return useMutation({
    mutationFn: (payload: AcceptStaffInvitationPayload) => acceptStaffInvitation(payload),
  });
}
