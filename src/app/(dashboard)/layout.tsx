"use client";

import { useEffect } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useProfileQuery } from "@/features/auth/hooks";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { getErrorMessage } from "@/lib/utils/errors";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  useAuthGuard({ requireAuth: true });

  const profileQuery = useProfileQuery(true);
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlHeight = document.documentElement.style.height;
    const previousBodyHeight = document.body.style.height;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.height = "100%";
    document.body.style.height = "100%";

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.height = previousHtmlHeight;
      document.body.style.height = previousBodyHeight;
    };
  }, []);

  useEffect(() => {
    if (profileQuery.data) {
      setSession({ user: profileQuery.data });
    }
  }, [profileQuery.data, setSession]);

  if (profileQuery.isLoading) {
    return <LoadingState label="Loading your workspace..." />;
  }

  if (profileQuery.isError) {
    return <ErrorState description={getErrorMessage(profileQuery.error)} onRetry={() => profileQuery.refetch()} />;
  }

  return <AppShell username={profileQuery.data?.username}>{children}</AppShell>;
}
