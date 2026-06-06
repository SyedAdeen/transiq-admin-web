"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type { StaffInvitation, StaffInvitationPayload, StaffMember } from "@/features/staff/types";

export async function getStaff() {
  const response = await apiClient.get("/user/staff");
  return unwrapApiData<StaffMember[]>(response.data);
}

export async function getStaffInvitations() {
  const response = await apiClient.get("/user/staff/invitations");
  return unwrapApiData<StaffInvitation[]>(response.data);
}

export async function createStaffInvitation(payload: StaffInvitationPayload) {
  const response = await apiClient.post("/user/staff/invitations", payload);
  return unwrapApiData<StaffInvitation>(response.data);
}

export async function resendStaffInvitation(id: string) {
  const response = await apiClient.post(`/user/staff/invitations/${id}/resend`);
  return unwrapApiData<StaffInvitation>(response.data);
}

export async function revokeStaffInvitation(id: string) {
  await apiClient.delete(`/user/staff/invitations/${id}`);
}
