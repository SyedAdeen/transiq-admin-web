"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from "@/features/auth/types";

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
    username: payload.username,
    password: payload.password,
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
