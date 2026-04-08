export const STORAGE_KEYS = {
  authToken: "transiq.auth.token",
  authMode: "transiq.auth.mode",
} as const;

export type AuthStorageMode = "local" | "session";
