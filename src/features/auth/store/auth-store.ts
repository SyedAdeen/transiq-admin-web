"use client";

import { create } from "zustand";

import type { User } from "@/features/auth/types";

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  setSession: (payload: { token?: string | null; user?: User | null }) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,
  setHydrated: (hydrated) => set({ hydrated }),
  setSession: ({ token, user }) =>
    set((state) => ({
      token: token === undefined ? state.token : token,
      user: user ?? state.user ?? null,
    })),
  clearSession: () => set({ token: null, user: null, hydrated: true }),
}));
