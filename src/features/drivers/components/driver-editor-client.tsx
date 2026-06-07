"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { DriverForm } from "@/features/drivers/components/driver-form";
import {
  useCreateDriverMutation,
  useDriverQuery,
  useUpdateDriverMutation,
} from "@/features/drivers/hooks";
import type { DriverFormValues } from "@/features/drivers/schemas/driver-schema";
import {
  mapDriverFormValuesToPayload,
  mapDriverToFormValues,
} from "@/features/drivers/utils/driver-form-mappers";
import { ReviewerRequestField } from "@/features/workflow/components/reviewer-request-fields";
import { WorkflowSection } from "@/features/workflow/components/workflow-section";
import { resubmitReview, submitReview } from "@/features/workflow/api";
import { formatActorName, getWorkflowAssignee, getWorkflowAssigneeId } from "@/features/workflow/utils";
import { APP_ROUTES } from "@/lib/constants/routes";
import { queryKeys } from "@/lib/constants/query-keys";
import { getErrorMessage } from "@/lib/utils/errors";
import { useToast } from "@/components/feedback/toast-provider";
import { useToastError } from "@/hooks/use-toast-error";

export function DriverEditorClient({ driverId }: { driverId?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(driverId);
  const userRole = useAuthStore((state) => state.user?.role);
  const requiresReviewRequest = userRole === "admin" || userRole === "operator";
  const [reviewerId, setReviewerId] = useState("");
  const createMutation = useCreateDriverMutation();
  const updateMutation = useUpdateDriverMutation(driverId ?? "");
  const detailQuery = useDriverQuery(driverId ?? "");
  const { pushToast } = useToast();
  const showError = useToastError();
  const lockedReviewerId = getWorkflowAssigneeId(detailQuery.data);
  const lockedReviewerName = formatActorName(getWorkflowAssignee(detailQuery.data));
  const isPendingReview = detailQuery.data?.approvalStatus === "PENDING_REVIEW" || detailQuery.data?.workflowStatus === "PENDING_REVIEW";
  const reviewerLocked = Boolean(isEdit && isPendingReview && lockedReviewerId);

  useEffect(() => {
    if (lockedReviewerId) {
      setReviewerId(lockedReviewerId);
    }
  }, [lockedReviewerId]);

  async function handleSubmit(values: DriverFormValues) {
    const payload = mapDriverFormValuesToPayload(values);

    try {
      if (requiresReviewRequest && !reviewerId) {
        pushToast({ title: "Select a reviewer before sending the request.", tone: "error" });
        return;
      }

      const wasRejected = detailQuery.data?.workflowStatus === "REJECTED" || detailQuery.data?.approvalStatus === "REJECTED";
      let savedDriverId = driverId;

      if (isEdit && driverId) {
        const driver = await updateMutation.mutateAsync(payload);
        savedDriverId = driver.id;
      } else {
        const driver = await createMutation.mutateAsync(payload);
        savedDriverId = driver.id;
      }

      if (requiresReviewRequest && savedDriverId && !reviewerLocked) {
        if (wasRejected) {
          await resubmitReview("drivers", savedDriverId, reviewerId);
        } else {
          await submitReview("drivers", savedDriverId, reviewerId);
        }
        queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("DRIVER", savedDriverId) });
        queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }

      pushToast({ title: requiresReviewRequest ? "Driver request sent" : isEdit ? "Driver updated" : "Driver created", tone: "success" });
      router.push(APP_ROUTES.drivers);
    } catch (error) {
      showError(error, isEdit ? "Unable to update driver" : "Unable to create driver");
    }
  }

  if (isEdit && detailQuery.isLoading) {
    return <LoadingState label="Loading driver..." />;
  }

  if (isEdit && detailQuery.isError) {
    return <ErrorState description={getErrorMessage(detailQuery.error)} onRetry={() => detailQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Driver registry"
        title={isEdit ? "Edit driver" : "Create driver"}
        description="Use the same structured form for both onboarding and maintaining driver records."
      />
      {isEdit && detailQuery.data ? (
        <WorkflowSection
          entityType="DRIVER"
          entityId={detailQuery.data.id}
          status={detailQuery.data.workflowStatus ?? detailQuery.data.approvalStatus ?? detailQuery.data.status}
        />
      ) : null}
      {detailQuery.data?.workflowStatus === "REJECTED" || detailQuery.data?.approvalStatus === "REJECTED" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {detailQuery.data.latestRejectionRemarks ?? detailQuery.data.rejectionRemarks ?? "Rejected. Review remarks before resubmitting."}
        </div>
      ) : null}
      <Card>
        <DriverForm
          defaultValues={mapDriverToFormValues(detailQuery.data)}
          onSubmit={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
          requestSection={
            requiresReviewRequest ? (
              <ReviewerRequestField
                entityType="DRIVER"
                reviewerId={reviewerId}
                onReviewerChange={setReviewerId}
                locked={reviewerLocked}
                lockedReviewerName={lockedReviewerName}
              />
            ) : undefined
          }
          submitLabel={requiresReviewRequest ? "Send Request" : "Save driver"}
          submitDisabled={requiresReviewRequest && !reviewerId}
        />
      </Card>
    </div>
  );
}
