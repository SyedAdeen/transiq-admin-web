"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type {
  AuthResponse,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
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
    fullName: payload.fullName,
    cnic: payload.cnic,
    phoneNumber: payload.phoneNumber,
    province: payload.province,
    city: payload.city,
    address: payload.address,
  });

  return unwrapApiData<AuthResponse>(response.data);
}

export async function login(payload: LoginPayload) {
  const response = await apiClient.post("/auth/login", {
    username: payload.username,
    password: payload.password,
  });

  return normalizeAuthResponse(unwrapApiData<AuthResponse>(response.data));
}

export async function getProfile() {
  const response = await apiClient.get("/admin/profile");
  return unwrapApiData<AuthUser>(response.data);
}

export async function ChangePassword(payload: ChangePasswordPayload) {
  const response = await apiClient.post("/auth/change-password", payload);
  return unwrapApiData<AuthResponse>(response.data);
}
