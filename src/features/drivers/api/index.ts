"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { Driver, DriverPayload } from "@/features/drivers/types";

export async function getDrivers() {
  const response = await apiClient.get("/drivers");
  return unwrapApiData<Driver[]>(response.data);
}

export async function getDriver(id: string) {
  const response = await apiClient.get(`/drivers/${id}`);
  return unwrapApiData<Driver>(response.data);
}

export async function createDriver(payload: DriverPayload) {
  const response = await apiClient.post("/drivers", payload);
  return unwrapApiData<Driver>(response.data);
}

export async function updateDriver(id: string, payload: DriverPayload) {
  const response = await apiClient.patch(`/drivers/${id}`, payload);
  return unwrapApiData<Driver>(response.data);
}

export async function deleteDriver(id: string) {
  await apiClient.delete(`/drivers/${id}`);
}
