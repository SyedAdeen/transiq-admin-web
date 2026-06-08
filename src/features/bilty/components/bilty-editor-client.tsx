"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/feedback/toast-provider";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { BiltyForm } from "@/features/bilty/components/bilty-form";
import { useBiltyQuery, useUpdateBiltyMutation } from "@/features/bilty/hooks";
import type { Bilty } from "@/features/bilty/types";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import {
  mapBiltyToFormValues,
  transformBiltyFormValuesToPayload,
  type NormalizedTransportType,
} from "@/features/bilty/utils/bilty-form";
import { BiltyRequestFields } from "@/features/workflow/components/reviewer-request-fields";
import { WorkflowSection } from "@/features/workflow/components/workflow-section";
import { resubmitBilty } from "@/features/workflow/api";
import { formatActorName } from "@/features/workflow/utils";
import type { WorkflowActor } from "@/features/workflow/types";
import { queryKeys } from "@/lib/constants/query-keys";
import { getErrorMessage } from "@/lib/utils/errors";

function getWorkflowStatus(bilty?: Bilty | null) {
  return bilty?.workflowStatus ?? bilty?.approvalStatus ?? bilty?.status;
}

function isRejected(bilty?: Bilty | null) {
  return getWorkflowStatus(bilty) === "REJECTED";
}

function canEditBilty(role?: string | null, bilty?: Bilty | null) {
  if (getWorkflowStatus(bilty) === "APPROVED") {
    return false;
  }

  if (role === "superadmin" || role === "admin") {
    return true;
  }

  return role === "operator" && isRejected(bilty);
}

function getRequestMode(role?: string | null, bilty?: Bilty | null) {
  if (!isRejected(bilty)) {
    return null;
  }

  return role === "operator" ? "VERIFY" : role === "admin" ? "APPROVE" : null;
}

function getActorId(actor?: WorkflowActor | string | null) {
  return typeof actor === "object" && actor ? actor.id ?? "" : "";
}

function getSelectedReviewerId(mode: "VERIFY" | "APPROVE" | null, bilty?: Bilty | null) {
  if (!bilty || !mode) {
    return "";
  }

  if (mode === "VERIFY") {
    return (
      getActorId(bilty.verifier) ||
      getActorId(bilty.workflowAssignment?.currentVerifier?.assignedTo) ||
      getActorId(bilty.workflowAssignment?.currentAssignee?.assignedTo)
    );
  }

  return (
    getActorId(bilty.approver) ||
    getActorId(bilty.workflowAssignment?.currentApprover?.assignedTo) ||
    getActorId(bilty.workflowAssignment?.currentAssignee?.assignedTo)
  );
}

function getVerifiedByDisplay(bilty: Bilty) {
  if (bilty.verifiedBy) {
    return formatActorName(bilty.verifiedBy);
  }

  return getWorkflowStatus(bilty) === "PENDING_VERIFICATION" ? "Pending" : "Not required";
}

export function BiltyEditorClient({ biltyId }: { biltyId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const userRole = useAuthStore((state) => state.user?.role);
  const biltyQuery = useBiltyQuery(biltyId);
  const updateMutation = useUpdateBiltyMutation(biltyId);
  const [reviewerId, setReviewerId] = useState("");
  const { pushToast } = useToast();
  const bilty = biltyQuery.data;
  const requestMode = getRequestMode(userRole, bilty);
  const selectedReviewerId = reviewerId || getSelectedReviewerId(requestMode, bilty);

  async function handleSubmit(values: BiltyFormValues, transportType?: NormalizedTransportType) {
    try {
      if (requestMode && !selectedReviewerId) {
        pushToast({ title: `Select ${requestMode === "VERIFY" ? "a verifier" : "an approver"} before sending the request.`, tone: "error" });
        return;
      }

      const savedBilty = await updateMutation.mutateAsync(transformBiltyFormValuesToPayload(values, transportType));

      if (requestMode) {
        const response = await resubmitBilty(
          savedBilty.id,
          requestMode === "VERIFY" ? { verifierId: selectedReviewerId } : { approverId: selectedReviewerId },
        );
        queryClient.setQueryData(queryKeys.bilty.detail(savedBilty.id), response.bilty);
        queryClient.setQueryData(queryKeys.workflow.detail("BILTY", savedBilty.id), response.workflow);
        queryClient.invalidateQueries({ queryKey: queryKeys.bilty.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.bilty.detail(savedBilty.id) });
        queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("BILTY", savedBilty.id) });
        queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }

      pushToast({ title: requestMode ? "Bilty updated and request sent" : "Bilty updated", tone: "success" });
      router.push(`/bilty/${savedBilty.id}`);
    } catch (error) {
      pushToast({ title: getErrorMessage(error, "Unable to update bilty"), tone: "error" });
    }
  }

  if (biltyQuery.isLoading) {
    return <LoadingState label="Loading bilty..." />;
  }

  if (biltyQuery.isError) {
    return <ErrorState description={getErrorMessage(biltyQuery.error)} onRetry={() => biltyQuery.refetch()} />;
  }

  if (!bilty) {
    return <ErrorState description="Bilty details are unavailable right now." />;
  }

  if (!canEditBilty(userRole, bilty)) {
    return <ErrorState description="This bilty cannot be edited by your role right now." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit bilty"
        description="Update bilty details and resend the workflow request when needed."
      />
      <WorkflowSection entityType="BILTY" entityId={bilty.id} status={getWorkflowStatus(bilty)} showEditAction={false} />
      {isRejected(bilty) ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {bilty.latestRejectionRemarks ?? bilty.rejectionRemarks ?? "Rejected. Review remarks before resubmitting."}
        </div>
      ) : null}
      <Card>
        <BiltyForm
          defaultValues={{
            ...mapBiltyToFormValues(bilty),
            preparedBy: formatActorName(bilty.preparedBy),
            verifiedBy: getVerifiedByDisplay(bilty),
            approvedBy: bilty.approvedBy ? formatActorName(bilty.approvedBy) : "Pending",
          }}
          onSubmit={handleSubmit}
          loading={updateMutation.isPending}
          submitLabel={requestMode === "VERIFY" ? "Send for Verification" : requestMode === "APPROVE" ? "Request Approval" : "Save bilty"}
          requestSection={
            requestMode ? (
              <BiltyRequestFields
                mode={requestMode}
                reviewerId={selectedReviewerId}
                onReviewerChange={setReviewerId}
              />
            ) : undefined
          }
          submitDisabled={Boolean(requestMode && !selectedReviewerId)}
        />
      </Card>
    </div>
  );
}
