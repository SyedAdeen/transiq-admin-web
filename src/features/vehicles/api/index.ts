"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type {
  AssignDriverPayload,
  Vehicle,
  VehiclePayload,
  VehicleType,
  VehicleTypeCreatePayload,
  VehicleTypeUpdatePayload,
} from "@/features/vehicles/types";

function hasRegistrationCardFiles(payload: VehiclePayload) {
  return Boolean(payload.registrationCardFront || payload.registrationCardBack);
}

function appendIfPresent(formData: FormData, key: string, value: string | number | boolean | File | null | undefined) {
  if (value === undefined || value === null || value === "") {
    return;
  }

  formData.append(key, value instanceof File ? value : String(value));
}

function toVehicleFormData(payload: VehiclePayload) {
  const formData = new FormData();

  appendIfPresent(formData, "vehicleNumber", payload.vehicleNumber);
  appendIfPresent(formData, "type", payload.type);
  appendIfPresent(formData, "vehicleTypeId", payload.vehicleTypeId);
  appendIfPresent(formData, "ready", payload.ready);
  appendIfPresent(formData, "remarks", payload.remarks);
  appendIfPresent(formData, "registrationCardFront", payload.registrationCardFront);
  appendIfPresent(formData, "registrationCardBack", payload.registrationCardBack);
  appendIfPresent(formData, "companyName", payload.companyName);
  appendIfPresent(formData, "ownerName", payload.ownerName);
  appendIfPresent(formData, "fatherHusbandName", payload.fatherHusbandName);
  appendIfPresent(formData, "cnic", payload.cnic);
  appendIfPresent(formData, "engineNumber", payload.engineNumber);
  appendIfPresent(formData, "chassisNumber", payload.chassisNumber);
  appendIfPresent(formData, "importPurchaseDate", payload.importPurchaseDate);
  appendIfPresent(formData, "registrationDate", payload.registrationDate);
  appendIfPresent(formData, "make", payload.make);
  appendIfPresent(formData, "seatingCapacity", payload.seatingCapacity);
  appendIfPresent(formData, "makerName", payload.makerName);
  appendIfPresent(formData, "horsePowerCc", payload.horsePowerCc);
  appendIfPresent(formData, "manufacturingYear", payload.manufacturingYear);
  appendIfPresent(formData, "color", payload.color);
  appendIfPresent(formData, "fuelType", payload.fuelType);
  appendIfPresent(formData, "fuelCapacity", payload.fuelCapacity);
  appendIfPresent(formData, "taxPaidUpTo", payload.taxPaidUpTo);
  appendIfPresent(formData, "taxPaidLifetime", payload.taxPaidLifetime);

  return formData;
}

function toJsonVehiclePayload(payload: VehiclePayload) {
  const jsonPayload = { ...payload };
  delete jsonPayload.registrationCardFront;
  delete jsonPayload.registrationCardBack;

  return jsonPayload;
}

export async function getVehicles() {
  const response = await apiClient.get("/vehicles");
  return unwrapApiData<Vehicle[]>(response.data);
}

export async function getVehicle(id: string) {
  const response = await apiClient.get(`/vehicles/${id}`);
  return unwrapApiData<Vehicle>(response.data);
}

export async function createVehicle(payload: VehiclePayload) {
  const body = hasRegistrationCardFiles(payload) ? toVehicleFormData(payload) : toJsonVehiclePayload(payload);
  const response = await apiClient.post("/vehicles", body);
  return unwrapApiData<Vehicle>(response.data);
}

export async function updateVehicle(id: string, payload: VehiclePayload) {
  const body = hasRegistrationCardFiles(payload) ? toVehicleFormData(payload) : toJsonVehiclePayload(payload);
  const response = await apiClient.patch(`/vehicles/${id}`, body);
  return unwrapApiData<Vehicle>(response.data);
}

export async function assignVehicleDriver(id: string, payload: AssignDriverPayload) {
  const response = await apiClient.patch(`/vehicles/${id}/assign-driver`, payload);
  return unwrapApiData<Vehicle>(response.data);
}

export async function deleteVehicle(id: string) {
  await apiClient.delete(`/vehicles/${id}`);
}

export async function getVehicleTypes() {
  const response = await apiClient.get("/vehicle-types");
  return unwrapApiData<VehicleType[]>(response.data);
}

export async function createVehicleType(payload: VehicleTypeCreatePayload) {
  const response = await apiClient.post("/vehicle-types", payload);
  return unwrapApiData<VehicleType>(response.data);
}

export async function updateVehicleType(id: string, payload: VehicleTypeUpdatePayload) {
  const response = await apiClient.patch(`/vehicle-types/${id}`, payload);
  return unwrapApiData<VehicleType>(response.data);
}

export async function deleteVehicleType(id: string) {
  await apiClient.delete(`/vehicle-types/${id}`);
}
