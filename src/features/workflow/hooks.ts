"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  approveBilty,
  approveReview,
  archiveReview,
  cancelBilty,
  getMyPendingReviews,
  getNotificationUnreadCount,
  getNotifications,
  getReviewers,
  getWorkflow,
  markAllNotificationsRead,
  markNotificationRead,
  rejectBilty,
  rejectReview,
  resubmitBilty,
  resubmitReview,
  submitBilty,
  submitReview,
  verifyBilty,
} from "@/features/workflow/api";
import type {
  BiltyVerifyPayload,
  BiltyWorkflowMutationResponse,
  BiltyWorkflowSubmitPayload,
  MyReviewsFilters,
  NotificationsFilters,
  ReviewEntityType,
  ReviewStage,
} from "@/features/workflow/types";
import type { Bilty } from "@/features/bilty/types";
import { resourceByEntityType } from "@/features/workflow/utils";
import { queryKeys } from "@/lib/constants/query-keys";

function entityListKey(entityType: ReviewEntityType) {
  if (entityType === "DRIVER") {
    return queryKeys.drivers.all;
  }

  if (entityType === "VEHICLE") {
    return queryKeys.vehicles.all;
  }

  if (entityType === "BILTY") {
    return queryKeys.bilty.all;
  }

  return queryKeys.termsAndConditions.all;
}

function entityDetailKey(entityType: ReviewEntityType, entityId: string) {
  if (entityType === "DRIVER") {
    return queryKeys.drivers.detail(entityId);
  }

  if (entityType === "VEHICLE") {
    return queryKeys.vehicles.detail(entityId);
  }

  if (entityType === "BILTY") {
    return queryKeys.bilty.detail(entityId);
  }

  return queryKeys.termsAndConditions.all;
}

function useWorkflowInvalidation(entityType: ReviewEntityType, entityId: string) {
  const queryClient = useQueryClient();

  return (data?: unknown) => {
    const biltyWorkflowData = data as Partial<BiltyWorkflowMutationResponse<Bilty>> | undefined;

    if (entityType === "BILTY" && biltyWorkflowData?.bilty) {
      queryClient.setQueryData(queryKeys.bilty.detail(entityId), biltyWorkflowData.bilty);
    }

    if (biltyWorkflowData?.workflow) {
      queryClient.setQueryData(queryKeys.workflow.detail(entityType, entityId), biltyWorkflowData.workflow);
    }

    queryClient.invalidateQueries({ queryKey: entityListKey(entityType) });
    queryClient.invalidateQueries({ queryKey: entityDetailKey(entityType, entityId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail(entityType, entityId) });
    queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };
}

export function useReviewersQuery(entityType: ReviewEntityType, stage: ReviewStage, enabled = true) {
  return useQuery({
    queryKey: queryKeys.workflow.reviewers(entityType, stage),
    queryFn: () => getReviewers(entityType, stage),
    enabled: enabled && Boolean(entityType && stage),
  });
}

export function useWorkflowQuery(entityType: ReviewEntityType, entityId: string) {
  return useQuery({
    queryKey: queryKeys.workflow.detail(entityType, entityId),
    queryFn: () => getWorkflow(entityType, entityId),
    enabled: Boolean(entityType && entityId),
  });
}

export function useMyPendingReviewsQuery(filters: MyReviewsFilters) {
  return useQuery({
    queryKey: queryKeys.workflow.myReviews(filters),
    queryFn: () => getMyPendingReviews(filters),
  });
}

export function useSubmitReviewMutation(entityType: ReviewEntityType, entityId: string) {
  const invalidate = useWorkflowInvalidation(entityType, entityId);
  const resource = entityType === "BILTY" ? "" : resourceByEntityType[entityType];

  return useMutation({
    mutationFn: (reviewerId: string) => submitReview(resource, entityId, reviewerId),
    onSuccess: invalidate,
  });
}

export function useResubmitReviewMutation(entityType: ReviewEntityType, entityId: string) {
  const invalidate = useWorkflowInvalidation(entityType, entityId);
  const resource = entityType === "BILTY" ? "" : resourceByEntityType[entityType];

  return useMutation({
    mutationFn: (reviewerId: string) => resubmitReview(resource, entityId, reviewerId),
    onSuccess: invalidate,
  });
}

export function useApproveReviewMutation(entityType: ReviewEntityType, entityId: string) {
  const invalidate = useWorkflowInvalidation(entityType, entityId);
  const resource = entityType === "BILTY" ? "" : resourceByEntityType[entityType];

  return useMutation({
    mutationFn: (remarks?: string) => approveReview(resource, entityId, remarks),
    onSuccess: invalidate,
  });
}

export function useRejectReviewMutation(entityType: ReviewEntityType, entityId: string) {
  const invalidate = useWorkflowInvalidation(entityType, entityId);
  const resource = entityType === "BILTY" ? "" : resourceByEntityType[entityType];

  return useMutation({
    mutationFn: (remarks: string) => rejectReview(resource, entityId, remarks),
    onSuccess: invalidate,
  });
}

export function useArchiveReviewMutation(entityType: ReviewEntityType, entityId: string) {
  const invalidate = useWorkflowInvalidation(entityType, entityId);
  const resource = entityType === "BILTY" ? "" : resourceByEntityType[entityType];

  return useMutation({
    mutationFn: () => archiveReview(resource, entityId),
    onSuccess: invalidate,
  });
}

export function useBiltyWorkflowMutation(entityId: string) {
  const invalidate = useWorkflowInvalidation("BILTY", entityId);

  return {
    submit: useMutation({
      mutationFn: (payload: BiltyWorkflowSubmitPayload) => submitBilty(entityId, payload),
      onSuccess: invalidate,
    }),
    resubmit: useMutation({
      mutationFn: (payload: BiltyWorkflowSubmitPayload) => resubmitBilty(entityId, payload),
      onSuccess: invalidate,
    }),
    verify: useMutation({
      mutationFn: (payload: BiltyVerifyPayload) => verifyBilty(entityId, payload),
      onSuccess: invalidate,
    }),
    approve: useMutation({
      mutationFn: (remarks?: string) => approveBilty(entityId, remarks),
      onSuccess: invalidate,
    }),
    reject: useMutation({
      mutationFn: (remarks: string) => rejectBilty(entityId, remarks),
      onSuccess: invalidate,
    }),
    cancel: useMutation({
      mutationFn: (reason: string) => cancelBilty(entityId, reason),
      onSuccess: invalidate,
    }),
  };
}

export function useNotificationsQuery(filters: NotificationsFilters) {
  return useQuery({
    queryKey: queryKeys.notifications.all(filters),
    queryFn: () => getNotifications(filters),
    refetchInterval: 45_000,
  });
}

export function useNotificationUnreadCountQuery() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: getNotificationUnreadCount,
    refetchInterval: 45_000,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
