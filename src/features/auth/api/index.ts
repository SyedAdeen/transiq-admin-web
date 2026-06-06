"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type {
  AcceptStaffInvitationPayload,
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  RegisterResendOtpPayload,
  RegisterStartResponse,
  RegisterVerifyOtpPayload,
  StaffInvitationValidation,
  User,
} from "@/features/auth/types";

function normalizeAuthResponse(payload: AuthResponse) {
  const token = payload.accessToken ?? payload.access_token ?? payload.token ?? null;

  if (!token) {
    throw new Error("The backend did not return an access token.");
  }

  return {
    token,
    user: payload.user ?? null,
  };
}

export async function register(payload: RegisterPayload) {
  const response = await apiClient.post("/auth/register", {
    email: payload.username,
    password: payload.password,
    confirmPassword: payload.confirmPassword,
    businessName: payload.businessName,
    ntn: payload.ntn,
    strn: payload.strn,
    businessType: payload.businessType,
    ...(payload.logo ? { logo: payload.logo } : {}),
    fullName: payload.fullName,
    cnic: payload.cnic,
    phoneNumber: payload.phoneNumber,
    province: payload.province,
    city: payload.city,
    address: payload.address,
    role: payload.role,
  });

  return unwrapApiData<AuthResponse>(response.data);
}

export async function startRegistration(payload: RegisterPayload) {
  const response = await apiClient.post("/auth/register", {
    email: payload.username,
    password: payload.password,
    confirmPassword: payload.confirmPassword,
    businessName: payload.businessName,
    ntn: payload.ntn,
    strn: payload.strn,
    businessType: payload.businessType,
    ...(payload.logo ? { logo: payload.logo } : {}),
    fullName: payload.fullName,
    cnic: payload.cnic,
    phoneNumber: payload.phoneNumber,
    province: payload.province,
    city: payload.city,
    address: payload.address,
    role: payload.role,
  });

  return unwrapApiData<RegisterStartResponse>(response.data);
}

export async function verifyRegistrationOtp(payload: RegisterVerifyOtpPayload) {
  const response = await apiClient.post("/auth/register/verify-otp", payload);
  return unwrapApiData<AuthResponse>(response.data);
}

export async function resendRegistrationOtp(payload: RegisterResendOtpPayload) {
  const response = await apiClient.post("/auth/register/resend-otp", payload);
  return unwrapApiData<RegisterStartResponse>(response.data);
}

export async function login(payload: LoginPayload) {
  const response = await apiClient.post("/auth/login", {
    username: payload.username,
    password: payload.password,
  });

  return normalizeAuthResponse(unwrapApiData<AuthResponse>(response.data));
}

export async function getProfile() {
  const response = await apiClient.get("/user/profile");
  return unwrapApiData<User>(response.data);
}

export async function ChangePassword(payload: ChangePasswordPayload) {
  const response = await apiClient.post("/auth/change-password", payload);
  return unwrapApiData<AuthResponse>(response.data);
}

export async function validateStaffInvitation(token: string) {
  const response = await apiClient.get("/auth/staff-invitations/validate", {
    params: { token },
  });
  return unwrapApiData<StaffInvitationValidation>(response.data);
}

export async function acceptStaffInvitation(payload: AcceptStaffInvitationPayload) {
  const response = await apiClient.post("/auth/staff-invitations/accept", payload);
  return unwrapApiData<AuthResponse>(response.data);
}
