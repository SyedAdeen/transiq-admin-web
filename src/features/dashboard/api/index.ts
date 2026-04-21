"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { DashboardOverview } from "@/features/dashboard/types";

export async function getDashboardOverview() {
  const response = await apiClient.get("/dashboard");
  return unwrapApiData<DashboardOverview>(response.data);
}

