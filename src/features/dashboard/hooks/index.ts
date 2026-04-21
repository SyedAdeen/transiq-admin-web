"use client";

import { useQuery } from "@tanstack/react-query";

import { getDashboardOverview } from "@/features/dashboard/api";
import { queryKeys } from "@/lib/constants/query-keys";

export function useDashboardOverviewQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard.overview,
    queryFn: getDashboardOverview,
  });
}

