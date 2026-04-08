"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ConfirmDialogProvider } from "@/components/dialogs/confirm-dialog-provider";
import { ToastProvider } from "@/components/feedback/toast-provider";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { APP_ROUTES } from "@/lib/constants/routes";
import { setUnauthorizedHandler } from "@/lib/axios/interceptors";
import { getStoredAuthToken } from "@/lib/utils/auth";

function AuthBootstrap() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const setHydrated = useAuthStore((state) => state.setHydrated);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    const token = getStoredAuthToken();
    setSession({ token });
    setHydrated(true);

    setUnauthorizedHandler(() => {
      clearSession();
      router.replace(APP_ROUTES.login);
    });
  }, [clearSession, router, setHydrated, setSession]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <ConfirmDialogProvider>
          <AuthBootstrap />
          {children}
        </ConfirmDialogProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
