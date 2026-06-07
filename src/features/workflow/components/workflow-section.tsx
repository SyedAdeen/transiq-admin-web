"use client";

import { useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { useToast } from "@/components/feedback/toast-provider";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useAuthStore } from "@/features/auth/store/auth-store";
import {
  useApproveReviewMutation,
  useArchiveReviewMutation,
  useBiltyWorkflowMutation,
  useRejectReviewMutation,
  useResubmitReviewMutation,
  useReviewersQuery,
  useSubmitReviewMutation,
  useWorkflowQuery,
} from "@/features/workflow/hooks";
import type { ReviewEntityType, Reviewer, ReviewStage } from "@/features/workflow/types";
import { formatActorName, getWorkflowAction } from "@/features/workflow/utils";
import { useToastError } from "@/hooks/use-toast-error";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate, formatStatusLabel } from "@/lib/utils/format";

type DialogMode = "submit" | "resubmit" | "approve" | "reject" | "archive" | "verify" | "cancel" | null;

function normalizeStatus(status?: string | null) {
  return (status ?? "").toUpperCase();
}

function shouldShowNonBiltyAction(action: Exclude<DialogMode, "verify" | "cancel" | null>, status?: string | null) {
  const normalized = normalizeStatus(status);

  if (action === "submit") {
    return !normalized || normalized === "DRAFT";
  }

  if (action === "resubmit") {
    return normalized === "REJECTED";
  }

  if (action === "approve" || action === "reject") {
    return normalized === "PENDING_REVIEW";
  }

  return normalized === "APPROVED";
}

function shouldShowBiltyAction(action: Exclude<DialogMode, "archive" | null>, status?: string | null) {
  const normalized = normalizeStatus(status);

  if (action === "submit") {
    return !normalized || normalized === "DRAFT";
  }

  if (action === "resubmit") {
    return normalized === "REJECTED";
  }

  if (action === "verify") {
    return normalized === "PENDING_VERIFICATION";
  }

  if (action === "approve") {
    return normalized === "PENDING_APPROVAL";
  }

  if (action === "reject") {
    return normalized === "PENDING_VERIFICATION" || normalized === "PENDING_APPROVAL";
  }

  return normalized !== "CANCELLED" && normalized !== "APPROVED";
}

export function WorkflowSection({
  entityType,
  entityId,
  status,
}: {
  entityType: ReviewEntityType;
  entityId: string;
  status?: string | null;
}) {
  const workflowQuery = useWorkflowQuery(entityType, entityId);
  const userRole = useAuthStore((state) => state.user?.role);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const { pushToast } = useToast();
  const showError = useToastError();
  const workflow = workflowQuery.data;
  const actions = workflow?.actions;

  const submitMutation = useSubmitReviewMutation(entityType, entityId);
  const resubmitMutation = useResubmitReviewMutation(entityType, entityId);
  const approveMutation = useApproveReviewMutation(entityType, entityId);
  const rejectMutation = useRejectReviewMutation(entityType, entityId);
  const archiveMutation = useArchiveReviewMutation(entityType, entityId);
  const biltyMutations = useBiltyWorkflowMutation(entityId);

  async function runAction(mode: Exclude<DialogMode, null>, values: ActionDialogValues) {
    try {
      if (entityType === "BILTY") {
        if (mode === "submit") {
          await biltyMutations.submit.mutateAsync({ verifierId: values.verifierId, approverId: values.approverId });
        } else if (mode === "resubmit") {
          await biltyMutations.resubmit.mutateAsync({ verifierId: values.verifierId, approverId: values.approverId });
        } else if (mode === "verify") {
          await biltyMutations.verify.mutateAsync(values.remarks);
        } else if (mode === "approve") {
          await biltyMutations.approve.mutateAsync(values.remarks);
        } else if (mode === "reject") {
          await biltyMutations.reject.mutateAsync(values.remarks);
        } else if (mode === "cancel") {
          await biltyMutations.cancel.mutateAsync(values.remarks);
        }
      } else if (mode === "submit") {
        await submitMutation.mutateAsync(values.reviewerId);
      } else if (mode === "resubmit") {
        await resubmitMutation.mutateAsync(values.reviewerId);
      } else if (mode === "approve") {
        await approveMutation.mutateAsync(values.remarks);
      } else if (mode === "reject") {
        await rejectMutation.mutateAsync(values.remarks);
      } else if (mode === "archive") {
        await archiveMutation.mutateAsync();
      }

      pushToast({ title: "Workflow updated", tone: "success" });
      setDialogMode(null);
    } catch (error) {
      showError(error, "Unable to update workflow");
    }
  }

  const isMutating =
    submitMutation.isPending ||
    resubmitMutation.isPending ||
    approveMutation.isPending ||
    rejectMutation.isPending ||
    archiveMutation.isPending ||
    biltyMutations.submit.isPending ||
    biltyMutations.resubmit.isPending ||
    biltyMutations.verify.isPending ||
    biltyMutations.approve.isPending ||
    biltyMutations.reject.isPending ||
    biltyMutations.cancel.isPending;

  if (workflowQuery.isLoading) {
    return <LoadingState label="Loading workflow..." />;
  }

  if (workflowQuery.isError) {
    return <ErrorState description={getErrorMessage(workflowQuery.error)} onRetry={() => workflowQuery.refetch()} />;
  }

  const currentTask = workflow?.currentTask;
  const timeline = workflow?.timeline ?? [];
  const canRequest = userRole === "superadmin" || userRole === "admin" || userRole === "operator";
  const canReview = userRole === "superadmin" || userRole === "admin";
  const canFinalApproveBilty = userRole === "superadmin";
  const canDestructiveWorkflow = userRole === "superadmin" || userRole === "admin";
  const actionButtons =
    entityType === "BILTY" ? (
      <>
        {canRequest && shouldShowBiltyAction("submit", status) && getWorkflowAction(actions, "submit") ? (
          <Button type="button" variant="secondary" onClick={() => setDialogMode("submit")} disabled={isMutating}>Submit</Button>
        ) : null}
        {canRequest && shouldShowBiltyAction("resubmit", status) && getWorkflowAction(actions, "resubmit") ? (
          <Button type="button" variant="secondary" onClick={() => setDialogMode("resubmit")} disabled={isMutating}>Resubmit</Button>
        ) : null}
        {canReview && shouldShowBiltyAction("verify", status) && getWorkflowAction(actions, "verify") ? (
          <Button type="button" onClick={() => setDialogMode("verify")} disabled={isMutating}>Verify</Button>
        ) : null}
        {canFinalApproveBilty && shouldShowBiltyAction("approve", status) && getWorkflowAction(actions, "approve") ? (
          <Button type="button" onClick={() => setDialogMode("approve")} disabled={isMutating}>Approve</Button>
        ) : null}
        {canReview && shouldShowBiltyAction("reject", status) && getWorkflowAction(actions, "reject") ? (
          <Button type="button" variant="danger" onClick={() => setDialogMode("reject")} disabled={isMutating}>Reject</Button>
        ) : null}
        {canDestructiveWorkflow && shouldShowBiltyAction("cancel", status) && getWorkflowAction(actions, "cancel") ? (
          <Button type="button" variant="secondary" onClick={() => setDialogMode("cancel")} disabled={isMutating}>Cancel</Button>
        ) : null}
      </>
    ) : (
      <>
        {canRequest && shouldShowNonBiltyAction("submit", status) && getWorkflowAction(actions, "submit") ? (
          <Button type="button" variant="secondary" onClick={() => setDialogMode("submit")} disabled={isMutating}>Submit review</Button>
        ) : null}
        {canRequest && shouldShowNonBiltyAction("resubmit", status) && getWorkflowAction(actions, "resubmit") ? (
          <Button type="button" variant="secondary" onClick={() => setDialogMode("resubmit")} disabled={isMutating}>Resubmit</Button>
        ) : null}
        {canReview && shouldShowNonBiltyAction("approve", status) && getWorkflowAction(actions, "approve") ? (
          <Button type="button" onClick={() => setDialogMode("approve")} disabled={isMutating}>Approve</Button>
        ) : null}
        {canReview && shouldShowNonBiltyAction("reject", status) && getWorkflowAction(actions, "reject") ? (
          <Button type="button" variant="danger" onClick={() => setDialogMode("reject")} disabled={isMutating}>Reject</Button>
        ) : null}
        {canDestructiveWorkflow && shouldShowNonBiltyAction("archive", status) && getWorkflowAction(actions, "archive") ? (
          <Button type="button" variant="secondary" onClick={() => setDialogMode("archive")} disabled={isMutating}>Archive</Button>
        ) : null}
      </>
    );

  return (
    <>
      <Card>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Workflow</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Review assignment, current task, and available workflow actions.</p>
          </div>
          <div className="flex flex-wrap gap-2">{actionButtons}</div>
        </div>

        <dl className="mt-6 grid gap-4 md:grid-cols-3">
          <WorkflowDetail label="Status" value={<StatusBadge status={status ?? currentTask?.status} />} />
          <WorkflowDetail label="Current stage" value={formatStatusLabel(currentTask?.stage)} />
          <WorkflowDetail label="Assigned to" value={formatActorName(currentTask?.assignedTo ?? currentTask?.reviewer ?? currentTask?.verifier ?? currentTask?.approver)} />
        </dl>

        <div className="mt-6 border-t border-[var(--color-border)] pt-5">
          <h3 className="text-sm font-semibold text-slate-950">Timeline</h3>
          {timeline.length ? (
            <ol className="mt-3 grid gap-3">
              {timeline.map((item, index) => (
                <li key={item.id ?? `${item.stage}-${index}`} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-semibold text-slate-900">{item.title ?? formatStatusLabel(item.action ?? item.stage)}</p>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{formatDate(item.updatedAt ?? item.createdAt)}</p>
                  {item.remarks ? <p className="mt-2 text-sm leading-6 text-slate-600">{item.remarks}</p> : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No workflow activity yet.</p>
          )}
        </div>
      </Card>
      {dialogMode ? (
        <ActionDialog
          entityType={entityType}
          mode={dialogMode}
          loading={isMutating}
          onCancel={() => setDialogMode(null)}
          onSubmit={(values) => runAction(dialogMode, values)}
        />
      ) : null}
    </>
  );
}

function WorkflowDetail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</dt>
      <dd className="mt-2 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

type ActionDialogValues = {
  reviewerId: string;
  verifierId: string;
  approverId: string;
  remarks: string;
};

function ActionDialog({
  entityType,
  mode,
  loading,
  onCancel,
  onSubmit,
}: {
  entityType: ReviewEntityType;
  mode: Exclude<DialogMode, null>;
  loading: boolean;
  onCancel: () => void;
  onSubmit: (values: ActionDialogValues) => Promise<void>;
}) {
  const [values, setValues] = useState<ActionDialogValues>({ reviewerId: "", verifierId: "", approverId: "", remarks: "" });
  const needsReviewer = mode === "submit" || mode === "resubmit";
  const needsRemarks = mode === "reject" || mode === "cancel";
  const reviewerQuery = useReviewersQuery(entityType, "REVIEW", entityType !== "BILTY" && needsReviewer);
  const verifierQuery = useReviewersQuery("BILTY", "VERIFY", entityType === "BILTY" && needsReviewer);
  const approverQuery = useReviewersQuery("BILTY", "APPROVE", entityType === "BILTY" && needsReviewer);
  const title = mode === "cancel" ? "Cancel bilty" : `${formatStatusLabel(mode)} workflow`;
  const canSubmit =
    (!needsRemarks || values.remarks.trim()) &&
    (!needsReviewer ||
      (entityType === "BILTY" ? values.verifierId && values.approverId : values.reviewerId));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div aria-modal="true" role="dialog" className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmit(values);
          }}
        >
          {needsReviewer && entityType !== "BILTY" ? (
            <ReviewerField
              id="reviewerId"
              label="Reviewer"
              value={values.reviewerId}
              reviewers={reviewerQuery.data ?? []}
              loading={reviewerQuery.isLoading}
              onChange={(value) => setValues((current) => ({ ...current, reviewerId: value }))}
            />
          ) : null}
          {needsReviewer && entityType === "BILTY" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <ReviewerField id="verifierId" label="Verifier" value={values.verifierId} reviewers={verifierQuery.data ?? []} loading={verifierQuery.isLoading} onChange={(value) => setValues((current) => ({ ...current, verifierId: value }))} />
              <ReviewerField id="approverId" label="Approver" value={values.approverId} reviewers={approverQuery.data ?? []} loading={approverQuery.isLoading} onChange={(value) => setValues((current) => ({ ...current, approverId: value }))} />
            </div>
          ) : null}
          {mode === "approve" || mode === "verify" || needsRemarks ? (
            <FormField label={mode === "cancel" ? "Reason" : "Remarks"} htmlFor="workflow-remarks" required={needsRemarks}>
              <textarea
                id="workflow-remarks"
                rows={4}
                value={values.remarks}
                onChange={(event) => setValues((current) => ({ ...current, remarks: event.target.value }))}
                className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10"
              />
            </FormField>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
            <Button type="submit" loading={loading} disabled={!canSubmit}>{formatStatusLabel(mode)}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ReviewerField({
  id,
  label,
  value,
  reviewers,
  loading,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  reviewers: Reviewer[];
  loading: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <FormField label={label} htmlFor={id} required>
      <Select id={id} value={value} onChange={(event) => onChange(event.target.value)} disabled={loading}>
        <option value="">{loading ? "Loading..." : `Select ${label.toLowerCase()}`}</option>
        {reviewers.map((reviewer) => (
          <option key={reviewer.id} value={reviewer.id}>
            {reviewer.fullName || reviewer.email}
          </option>
        ))}
      </Select>
    </FormField>
  );
}
