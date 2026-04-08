"use client";

import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { clearStoredAuth, getStoredAuthToken } from "@/lib/utils/auth";

type UnauthorizedHandler = () => void;

let handleUnauthorized: UnauthorizedHandler | null = null;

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
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    clearStoredAuth();
    handleUnauthorized?.();
  }

  return Promise.reject(error);
}
