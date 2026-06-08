"use client";

import { FormField } from "@/components/forms/form-field";
import { Select } from "@/components/ui/select";
import { useReviewersQuery } from "@/features/workflow/hooks";
import type { ReviewEntityType, ReviewStage } from "@/features/workflow/types";

function ReviewerSelect({
  id,
  label,
  entityType,
  stage,
  value,
  onChange,
  disabled,
  currentLabel,
}: {
  id: string;
  label: string;
  entityType: ReviewEntityType;
  stage: ReviewStage;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  currentLabel?: string;
}) {
  const reviewersQuery = useReviewersQuery(entityType, stage);
  const reviewers = (reviewersQuery.data ?? []).filter((reviewer) => {
    if (entityType !== "BILTY") {
      return true;
    }

    const role = reviewer.role.toLowerCase();
    return stage === "VERIFY" ? role === "admin" || role === "superadmin" : role === "superadmin";
  });
  const hasCurrentReviewer = value && reviewers.some((reviewer) => reviewer.id === value);
  const placeholder = reviewersQuery.isLoading
    ? "Loading reviewers..."
    : reviewersQuery.isError
      ? "Unable to load reviewers"
      : reviewers.length
        ? `Select ${label.toLowerCase()}`
        : `No ${label.toLowerCase()} available`;

  return (
    <FormField label={label} htmlFor={id} required>
      <Select id={id} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled || reviewersQuery.isLoading}>
        <option value="">{placeholder}</option>
        {value && !hasCurrentReviewer ? <option value={value}>{currentLabel ?? "Current reviewer"}</option> : null}
        {reviewers.map((reviewer) => (
          <option key={reviewer.id} value={reviewer.id}>
            {reviewer.fullName || reviewer.email} ({reviewer.role})
          </option>
        ))}
      </Select>
      {reviewersQuery.isError ? <p className="mt-1 text-xs text-amber-700">Unable to load reviewers.</p> : null}
    </FormField>
  );
}

export function ReviewerRequestField({
  entityType,
  reviewerId,
  onReviewerChange,
  locked,
  lockedReviewerName,
}: {
  entityType: Exclude<ReviewEntityType, "BILTY">;
  reviewerId: string;
  onReviewerChange: (value: string) => void;
  locked?: boolean;
  lockedReviewerName?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <h2 className="text-base font-semibold text-slate-950">Send Request</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {locked ? "This record is already assigned for review." : "Select a reviewer before saving this record for review."}
      </p>
      <div className="mt-4 max-w-md">
        <ReviewerSelect
          id={`${entityType.toLowerCase()}ReviewerId`}
          label="Reviewer"
          entityType={entityType}
          stage="REVIEW"
          value={reviewerId}
          onChange={onReviewerChange}
          disabled={locked}
          currentLabel={lockedReviewerName}
        />
      </div>
    </div>
  );
}

export function BiltyRequestFields({
  mode,
  reviewerId,
  onReviewerChange,
}: {
  mode: "VERIFY" | "APPROVE";
  reviewerId: string;
  onReviewerChange: (value: string) => void;
}) {
  const isVerify = mode === "VERIFY";
  const label = isVerify ? "Verifier" : "Approver";
  const stage = isVerify ? "VERIFY" : "APPROVE";

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <h2 className="text-base font-semibold text-slate-950">Send Request</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {isVerify ? "Select one verifier before sending this bilty for verification." : "Select one approver before requesting approval for this bilty."}
      </p>
      <div className="mt-4 max-w-md">
        <ReviewerSelect id={`bilty${label}Id`} label={label} entityType="BILTY" stage={stage} value={reviewerId} onChange={onReviewerChange} />
      </div>
    </div>
  );
}
