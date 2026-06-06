"use client";

import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { clearStoredAuth, getStoredAuthToken } from "@/lib/utils/auth";

type UnauthorizedHandler = () => void;

let handleUnauthorized: UnauthorizedHandler | null = null;

const publicAuthPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/register/verify-otp",
  "/auth/register/resend-otp",
  "/auth/staff-invitations/validate",
  "/auth/staff-invitations/accept",
];

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  handleUnauthorized = handler;
}

export function attachRequestInterceptor() {
  return (config: InternalAxiosRequestConfig) => {
    const token = getStoredAuthToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  };
}

export function attachResponseErrorInterceptor(error: AxiosError) {
  if (axios.isAxiosError(error) && error.response?.status === 401 && !isPublicAuthRequest(error.config?.url)) {
    clearStoredAuth();
    handleUnauthorized?.();
  }

  return Promise.reject(error);
}

function isPublicAuthRequest(url?: string) {
  if (!url) {
    return false;
  }

  return publicAuthPaths.some((path) => url === path || url.startsWith(`${path}?`));
}
