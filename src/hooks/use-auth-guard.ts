"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { APP_ROUTES } from "@/lib/constants/routes";
import { getStoredAuthToken } from "@/lib/utils/auth";

type UseAuthGuardOptions = {
  enabled?: boolean;
  requireAuth: boolean;
  redirectTo?: string;
};

export function useAuthGuard({ enabled = true, requireAuth, redirectTo }: UseAuthGuardOptions) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const token = getStoredAuthToken();

    if (requireAuth && !token) {
      const destination = redirectTo ?? `${APP_ROUTES.login}?next=${encodeURIComponent(pathname)}`;
      router.replace(destination);
    }

    if (!requireAuth && token) {
      router.replace(redirectTo ?? APP_ROUTES.dashboard);
    }
  }, [enabled, pathname, redirectTo, requireAuth, router]);
}
