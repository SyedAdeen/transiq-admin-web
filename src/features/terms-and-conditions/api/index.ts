"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { TermsAndConditions, TermsAndConditionsPayload } from "@/features/terms-and-conditions/types";

export async function getTermsAndConditions() {
  const response = await apiClient.get("/terms-and-conditions");
  const data = unwrapApiData<TermsAndConditions[] | TermsAndConditions | null>(response.data);
  return Array.isArray(data) ? data : data ? [data] : [];
}

export async function createTermsAndConditions(payload: TermsAndConditionsPayload) {
  const response = await apiClient.post("/terms-and-conditions", payload);
  return unwrapApiData<TermsAndConditions>(response.data);
}

export async function updateTermsAndConditions(id: string, payload: TermsAndConditionsPayload) {
  const response = await apiClient.patch(`/terms-and-conditions/${id}`, payload);
  return unwrapApiData<TermsAndConditions>(response.data);
}

export async function deleteTermsAndConditions(id: string) {
  const response = await apiClient.delete(`/terms-and-conditions/${id}`);
  return unwrapApiData<TermsAndConditions>(response.data);
}
