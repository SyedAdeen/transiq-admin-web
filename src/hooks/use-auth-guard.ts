"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { APP_ROUTES } from "@/lib/constants/routes";
import { getStoredAuthToken } from "@/lib/utils/auth";

type UseAuthGuardOptions = {
  requireAuth: boolean;
  redirectTo?: string;
};

export function useAuthGuard({ requireAuth, redirectTo }: UseAuthGuardOptions) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = getStoredAuthToken();

    if (requireAuth && !token) {
      const destination = redirectTo ?? `${APP_ROUTES.login}?next=${encodeURIComponent(pathname)}`;
      router.replace(destination);
    }

    if (!requireAuth && token) {
      router.replace(redirectTo ?? APP_ROUTES.dashboard);
    }
  }, [pathname, redirectTo, requireAuth, router]);
}
