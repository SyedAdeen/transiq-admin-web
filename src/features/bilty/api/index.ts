"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { Bilty, BiltyNextNumber, CreateBiltyPayload, TransportDetailsOptions, UpdateBiltyStatusPayload } from "@/features/bilty/types";
import type { Driver } from "@/features/drivers/types";
import type { Vehicle } from "@/features/vehicles/types";

function getFilenameFromContentDisposition(value?: string) {
  const match = value?.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
  return match?.[1] ? decodeURIComponent(match[1].replace(/"$/, "")) : undefined;
}

export async function getBilties() {
  const response = await apiClient.get("/bilty");
  return unwrapApiData<Bilty[]>(response.data);
}

export async function getBilty(id: string) {
  const response = await apiClient.get(`/bilty/${id}`);
  return unwrapApiData<Bilty>(response.data);
}

export async function createBilty(payload: CreateBiltyPayload) {
  const response = await apiClient.post("/bilty", payload);
  return unwrapApiData<Bilty>(response.data);
}

export async function updateBilty(id: string, payload: CreateBiltyPayload) {
  const response = await apiClient.patch(`/bilty/${id}`, payload);
  return unwrapApiData<Bilty>(response.data);
}

export async function getNextBiltyNumber() {
  const response = await apiClient.get("/bilty/next-number");
  return unwrapApiData<BiltyNextNumber>(response.data);
}

export async function getAvailableBiltyDrivers() {
  const response = await apiClient.get("/bilty/available-drivers");
  return unwrapApiData<Driver[]>(response.data);
}

export async function getAvailableBiltyVehicles() {
  const response = await apiClient.get("/bilty/available-vehicles");
  return unwrapApiData<Vehicle[]>(response.data);
}

export async function getTransportDetailsOptions() {
  const response = await apiClient.get("/transport-details/options");
  return unwrapApiData<TransportDetailsOptions>(response.data);
}

export async function updateBiltyStatus(id: string, payload: UpdateBiltyStatusPayload) {
  const response = await apiClient.patch(`/bilty/${id}/status`, payload);
  return unwrapApiData<Bilty>(response.data);
}

export async function getBiltyPdf(id: string) {
  const response = await apiClient.get<Blob>(`/bilty/${id}/pdf`, {
    responseType: "blob",
  });

  return {
    blob: response.data,
    filename: getFilenameFromContentDisposition(response.headers["content-disposition"]),
  };
}
