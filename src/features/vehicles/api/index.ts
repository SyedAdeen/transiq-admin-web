"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { AssignDriverPayload, Vehicle, VehiclePayload } from "@/features/vehicles/types";

export async function getVehicles() {
  const response = await apiClient.get("/vehicles");
  return unwrapApiData<Vehicle[]>(response.data);
}

export async function getVehicle(id: string) {
  const response = await apiClient.get(`/vehicles/${id}`);
  return unwrapApiData<Vehicle>(response.data);
}

export async function createVehicle(payload: VehiclePayload) {
  const response = await apiClient.post("/vehicles", payload);
  return unwrapApiData<Vehicle>(response.data);
}

export async function updateVehicle(id: string, payload: VehiclePayload) {
  const response = await apiClient.patch(`/vehicles/${id}`, payload);
  return unwrapApiData<Vehicle>(response.data);
}

export async function assignVehicleDriver(id: string, payload: AssignDriverPayload) {
  const response = await apiClient.patch(`/vehicles/${id}/assign-driver`, payload);
  return unwrapApiData<Vehicle>(response.data);
}

export async function deleteVehicle(id: string) {
  await apiClient.delete(`/vehicles/${id}`);
}
