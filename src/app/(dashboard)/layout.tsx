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
