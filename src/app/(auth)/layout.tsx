"use client";

import { useAuthGuard } from "@/hooks/use-auth-guard";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  useAuthGuard({ requireAuth: false });

  return children;
}
