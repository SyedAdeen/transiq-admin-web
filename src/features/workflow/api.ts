"use client";

import { apiClient } from "@/lib/axios/client";
import { unwrapApiData } from "@/types/api";

import type {
  MyReviewItem,
  MyReviewsFilters,
  NotificationsFilters,
  NotificationsResponse,
  PaginatedResponse,
  Reviewer,
  ReviewEntityType,
  ReviewStage,
  BiltyVerifyPayload,
  BiltyWorkflowMutationResponse,
  BiltyWorkflowSubmitPayload,
  WorkflowDetail,
} from "@/features/workflow/types";
import type { Bilty } from "@/features/bilty/types";

function cleanParams(params: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  );
}

export async function getReviewers(entityType: ReviewEntityType, stage: ReviewStage) {
  const response = await apiClient.get("/user/reviewers", {
    params: { entityType, stage },
  });

  return unwrapApiData<Reviewer[]>(response.data);
}

export async function getWorkflow(entityType: ReviewEntityType, entityId: string) {
  const response = await apiClient.get(`/workflow/${entityType}/${entityId}`);
  return unwrapApiData<WorkflowDetail>(response.data);
}

export async function getMyPendingReviews(filters: MyReviewsFilters) {
  const response = await apiClient.get("/reviews/my-pending", {
    params: cleanParams(filters),
  });

  const payload = response.data;
  if (payload && typeof payload === "object" && "items" in payload && "pagination" in payload) {
    return payload as PaginatedResponse<MyReviewItem>;
  }

  return unwrapApiData<PaginatedResponse<MyReviewItem>>(payload);
}

export async function submitReview(resource: string, id: string, reviewerId: string) {
  const response = await apiClient.post(`/${resource}/${id}/submit-review`, { reviewerId });
  return unwrapApiData<unknown>(response.data);
}

export async function resubmitReview(resource: string, id: string, reviewerId: string) {
  const response = await apiClient.post(`/${resource}/${id}/resubmit`, { reviewerId });
  return unwrapApiData<unknown>(response.data);
}

export async function approveReview(resource: string, id: string, remarks?: string) {
  const response = await apiClient.post(`/${resource}/${id}/approve`, remarks?.trim() ? { remarks: remarks.trim() } : {});
  return unwrapApiData<unknown>(response.data);
}

export async function rejectReview(resource: string, id: string, remarks: string) {
  const response = await apiClient.post(`/${resource}/${id}/reject`, { remarks: remarks.trim() });
  return unwrapApiData<unknown>(response.data);
}

export async function archiveReview(resource: string, id: string) {
  const response = await apiClient.post(`/${resource}/${id}/archive`);
  return unwrapApiData<unknown>(response.data);
}

export async function submitBilty(id: string, payload: BiltyWorkflowSubmitPayload) {
  const response = await apiClient.post(`/bilty/${id}/submit`, payload);
  return unwrapApiData<BiltyWorkflowMutationResponse<Bilty>>(response.data);
}

export async function resubmitBilty(id: string, payload: BiltyWorkflowSubmitPayload) {
  const response = await apiClient.post(`/bilty/${id}/resubmit`, payload);
  return unwrapApiData<BiltyWorkflowMutationResponse<Bilty>>(response.data);
}

export async function verifyBilty(id: string, payload: BiltyVerifyPayload) {
  const body = {
    approverId: payload.approverId,
    ...(payload.remarks?.trim() ? { remarks: payload.remarks.trim() } : {}),
  };
  const response = await apiClient.post(`/bilty/${id}/verify`, body);
  return unwrapApiData<BiltyWorkflowMutationResponse<Bilty>>(response.data);
}

export async function approveBilty(id: string, remarks?: string) {
  const response = await apiClient.post(`/bilty/${id}/approve`, remarks?.trim() ? { remarks: remarks.trim() } : {});
  return unwrapApiData<BiltyWorkflowMutationResponse<Bilty>>(response.data);
}

export async function rejectBilty(id: string, remarks: string) {
  const response = await apiClient.post(`/bilty/${id}/reject`, { remarks: remarks.trim() });
  return unwrapApiData<BiltyWorkflowMutationResponse<Bilty>>(response.data);
}

export async function cancelBilty(id: string, reason: string) {
  const response = await apiClient.post(`/bilty/${id}/cancel`, { reason: reason.trim() });
  return unwrapApiData<BiltyWorkflowMutationResponse<Bilty>>(response.data);
}

export async function getNotifications(filters: NotificationsFilters) {
  const response = await apiClient.get("/notifications", {
    params: cleanParams(filters),
  });

  const payload = response.data;
  if (payload && typeof payload === "object" && "items" in payload && "unreadCount" in payload) {
    return payload as NotificationsResponse;
  }

  return unwrapApiData<NotificationsResponse>(payload);
}

export async function getNotificationUnreadCount() {
  const response = await apiClient.get("/notifications/unread-count");
  const data = unwrapApiData<{ unreadCount?: number; count?: number } | number>(response.data);

  return typeof data === "number" ? data : data.unreadCount ?? data.count ?? 0;
}

export async function markNotificationRead(id: string) {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return unwrapApiData<unknown>(response.data);
}

export async function markAllNotificationsRead() {
  const response = await apiClient.patch("/notifications/read-all");
  return unwrapApiData<unknown>(response.data);
}
