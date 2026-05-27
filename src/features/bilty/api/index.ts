"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { Bilty, BiltyNextNumber, CreateBiltyPayload, TransportDetailsOptions, UpdateBiltyStatusPayload } from "@/features/bilty/types";
import type { Driver } from "@/features/drivers/types";
import type { Vehicle } from "@/features/vehicles/types";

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
