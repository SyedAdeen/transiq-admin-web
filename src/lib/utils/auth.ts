"use client";

import { STORAGE_KEYS, type AuthStorageMode } from "@/lib/constants/storage-keys";

function getStorage(mode: AuthStorageMode) {
  if (typeof window === "undefined") {
    return null;
  }

  return mode === "session" ? window.sessionStorage : window.localStorage;
}

export function saveAuthToken(token: string, mode: AuthStorageMode = "local") {
  const storage = getStorage(mode);
  const alternateStorage = getStorage(mode === "local" ? "session" : "local");

  storage?.setItem(STORAGE_KEYS.authToken, token);
  storage?.setItem(STORAGE_KEYS.authMode, mode);
  alternateStorage?.removeItem(STORAGE_KEYS.authToken);
  alternateStorage?.removeItem(STORAGE_KEYS.authMode);
}

export function getStoredAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    window.localStorage.getItem(STORAGE_KEYS.authToken) ??
    window.sessionStorage.getItem(STORAGE_KEYS.authToken)
  );
}

export function clearStoredAuth() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEYS.authToken);
  window.localStorage.removeItem(STORAGE_KEYS.authMode);
  window.sessionStorage.removeItem(STORAGE_KEYS.authToken);
  window.sessionStorage.removeItem(STORAGE_KEYS.authMode);
}
