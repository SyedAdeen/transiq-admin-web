"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { useToast } from "@/components/feedback/toast-provider";
import { FormField } from "@/components/forms/form-field";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/features/auth/store/auth-store";
import {
  useCreateTermsAndConditionsMutation,
  useDeleteTermsAndConditionsMutation,
  useTermsAndConditionsQuery,
  useUpdateTermsAndConditionsMutation,
} from "@/features/terms-and-conditions/hooks";
import type { TermsAndConditions } from "@/features/terms-and-conditions/types";
import { ReviewerRequestField } from "@/features/workflow/components/reviewer-request-fields";
import { resubmitReview, submitReview } from "@/features/workflow/api";
import { formatActorName, getWorkflowAssignee } from "@/features/workflow/utils";
import {
  canManageTermsAndConditions,
  normalizeTermsClauses,
  parseTermsClausesInput,
  termsClausesToText,
} from "@/features/terms-and-conditions/utils/terms-and-conditions";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { useToastError } from "@/hooks/use-toast-error";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate } from "@/lib/utils/format";
import { queryKeys } from "@/lib/constants/query-keys";

const termsFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  clausesText: z.string().trim().min(1, "At least one clause is required."),
  isActive: z.boolean(),
});

type TermsFormValues = z.infer<typeof termsFormSchema>;

function isArchivedTerms(terms: TermsAndConditions) {
  return Boolean(
    terms.archivedAt ||
      terms.supersededAt ||
      terms.workflowStatus === "ARCHIVED" ||
      terms.approvalStatus === "ARCHIVED",
  );
}

function capitalizeFirstLetter(value: string) {
  return value.replace(/^([a-z])/, (_match, letter: string) => letter.toUpperCase());
}

function formatClauseEditorLine(line: string) {
  const cleaned = line.replace(/^\s*[-*]\s*/, "").trimStart();

  if (!cleaned) {
    return line.trim() ? "- " : "";
  }

  return `- ${capitalizeFirstLetter(cleaned)}`;
}

function formatClausesEditorText(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => formatClauseEditorLine(line))
    .join("\n");
}

function getClausesEditorDefault(terms: TermsAndConditions | null) {
  const formatted = terms ? formatClausesEditorText(termsClausesToText(terms.clauses)) : "";
  return formatted.trim() ? formatted : "- ";
}

export function TermsAndConditionsPageClient() {
  const userRole = useAuthStore((state) => state.user?.role);
  const queryClient = useQueryClient();
  const canManage = canManageTermsAndConditions(userRole);
  const requiresReviewRequest = userRole === "admin" || userRole === "operator";
  const termsQuery = useTermsAndConditionsQuery();
  const createMutation = useCreateTermsAndConditionsMutation();
  const updateMutation = useUpdateTermsAndConditionsMutation();
  const deleteMutation = useDeleteTermsAndConditionsMutation();
  const { confirm } = useConfirmDialog();
  const { pushToast } = useToast();
  const showError = useToastError();
  const [editingTerms, setEditingTerms] = useState<TermsAndConditions | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [reviewerId, setReviewerId] = useState("");

  const sortedTerms = useMemo(
    () =>
      [...(termsQuery.data ?? [])].sort((first, second) => {
        if (first.isActive !== second.isActive) {
          return first.isActive ? -1 : 1;
        }

        return new Date(second.updatedAt ?? second.createdAt ?? 0).getTime() - new Date(first.updatedAt ?? first.createdAt ?? 0).getTime();
      }),
    [termsQuery.data],
  );

  function openCreateEditor() {
    setEditingTerms(null);
    setReviewerId("");
    setIsEditorOpen(true);
  }

  function openEditEditor(terms: TermsAndConditions) {
    setEditingTerms(terms);
    setReviewerId("");
    setIsEditorOpen(true);
  }

  async function handleDelete(terms: TermsAndConditions) {
    const accepted = await confirm({
      title: `Delete ${terms.title}?`,
      description: "This will permanently remove these terms and conditions.",
      confirmLabel: "Delete",
      tone: "danger",
    });

    if (!accepted) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(terms.id);
      pushToast({ title: "Terms deleted", tone: "success" });
    } catch (error) {
      showError(error, "Unable to delete terms");
    }
  }

  async function handleSave(values: TermsFormValues) {
    if (requiresReviewRequest && !reviewerId) {
      pushToast({ title: "Select a reviewer before sending the request.", tone: "error" });
      return;
    }

    const payload = {
      title: values.title.trim(),
      clauses: parseTermsClausesInput(values.clausesText),
      isActive: values.isActive,
    };

    try {
      const wasRejected = editingTerms?.workflowStatus === "REJECTED" || editingTerms?.approvalStatus === "REJECTED";
      let savedTerms: TermsAndConditions;

      if (editingTerms) {
        savedTerms = await updateMutation.mutateAsync({ id: editingTerms.id, payload });
      } else {
        savedTerms = await createMutation.mutateAsync(payload);
      }

      if (requiresReviewRequest) {
        if (wasRejected) {
          await resubmitReview("terms-and-conditions", savedTerms.id, reviewerId);
        } else {
          await submitReview("terms-and-conditions", savedTerms.id, reviewerId);
        }
        queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("TERMS_AND_CONDITIONS", savedTerms.id) });
        queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }

      pushToast({ title: requiresReviewRequest ? "Terms request sent" : editingTerms ? "Terms updated" : "Terms created", tone: "success" });
      setIsEditorOpen(false);
      setEditingTerms(null);
      setReviewerId("");
    } catch (error) {
      showError(error, editingTerms ? "Unable to update terms" : "Unable to create terms");
    }
  }

  if (termsQuery.isLoading) {
    return <LoadingState label="Loading terms and conditions..." />;
  }

  if (termsQuery.isError) {
    return <ErrorState description={getErrorMessage(termsQuery.error)} onRetry={() => termsQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Terms & Conditions"
        description="Manage the clauses shown during bilty creation and review."
        actions={
          canManage ? (
            <Button type="button" onClick={openCreateEditor}>
              Add terms
            </Button>
          ) : null
        }
      />

      {!sortedTerms.length ? (
        <EmptyState
          title="No terms configured"
          description={
            canManage
              ? "Add terms and conditions before creating bilties that need clause acceptance."
              : "No active terms and conditions are available yet."
          }
          action={
            canManage ? (
              <Button type="button" onClick={openCreateEditor}>
                Add terms
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4">
          {sortedTerms.map((terms) => (
            <TermsCard
              key={terms.id}
              terms={terms}
              canManage={canManage}
              canDelete={userRole === "superadmin"}
              isArchived={isArchivedTerms(terms)}
              deleting={deleteMutation.isPending}
              onEdit={() => openEditEditor(terms)}
              onDelete={() => handleDelete(terms)}
            />
          ))}
        </div>
      )}

      {isEditorOpen ? (
        <TermsEditorDialog
          terms={editingTerms}
          loading={createMutation.isPending || updateMutation.isPending}
          onCancel={() => {
            setIsEditorOpen(false);
            setEditingTerms(null);
          }}
          onSubmit={handleSave}
          requestSection={
            requiresReviewRequest ? (
              <ReviewerRequestField entityType="TERMS_AND_CONDITIONS" reviewerId={reviewerId} onReviewerChange={setReviewerId} />
            ) : undefined
          }
          submitDisabled={requiresReviewRequest && !reviewerId}
          submitLabel={requiresReviewRequest ? "Send Request" : "Save terms"}
        />
      ) : null}
    </div>
  );
}

function TermsCard({
  terms,
  canManage,
  canDelete,
  isArchived,
  deleting,
  onEdit,
  onDelete,
}: {
  terms: TermsAndConditions;
  canManage: boolean;
  canDelete: boolean;
  isArchived: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const clauses = normalizeTermsClauses(terms.clauses);

  return (
    <Card>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-950">{terms.title}</h2>
            <span className="rounded-full bg-[var(--color-surface-muted)] px-3 py-1 text-xs font-semibold text-slate-600">
              {terms.isActive ? "Active" : "Inactive"}
            </span>
            <StatusBadge status={terms.workflowStatus ?? terms.approvalStatus ?? (terms.isActive ? "DRAFT" : "ARCHIVED")} />
          </div>
          <p className="mt-2 text-sm text-slate-500">Updated {formatDate(terms.updatedAt ?? terms.createdAt)}</p>
          <p className="mt-1 text-sm text-slate-500">Assignee {formatActorName(getWorkflowAssignee(terms))}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
            {terms.publishedAt ? <span>Published {formatDate(terms.publishedAt)}</span> : null}
            {terms.supersededAt ? <span>Superseded {formatDate(terms.supersededAt)}</span> : null}
          </div>
          {terms.workflowStatus === "REJECTED" || terms.approvalStatus === "REJECTED" ? (
            <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
              {terms.latestRejectionRemarks ?? terms.rejectionRemarks ?? "Rejected. Review remarks before resubmitting."}
            </p>
          ) : null}
        </div>
        {canManage && !isArchived ? (
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="secondary" onClick={onEdit}>
              Edit
            </Button>
            {canDelete ? (
              <Button type="button" variant="danger" onClick={onDelete} disabled={deleting}>
                Delete
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
        {clauses.length ? clauses.map((clause) => <li key={clause}>{clause}</li>) : <li>No clauses added.</li>}
      </ol>
    </Card>
  );
}

function TermsEditorDialog({
  terms,
  loading,
  onCancel,
  onSubmit,
  requestSection,
  submitDisabled,
  submitLabel = "Save terms",
}: {
  terms: TermsAndConditions | null;
  loading: boolean;
  onCancel: () => void;
  onSubmit: (values: TermsFormValues) => Promise<void>;
  requestSection?: React.ReactNode;
  submitDisabled?: boolean;
  submitLabel?: string;
}) {
  const form = useForm<TermsFormValues>({
    resolver: zodResolver(termsFormSchema),
    defaultValues: {
      title: terms?.title ?? "",
      clausesText: getClausesEditorDefault(terms),
      isActive: terms?.isActive ?? true,
    },
  });
  useClearFieldErrorsOnChange(form);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div aria-modal="true" role="dialog" className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-slate-950">{terms ? "Edit terms" : "Add terms"}</h2>

        <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField label="Title" htmlFor="terms-title" error={form.formState.errors.title?.message} required>
            <Input id="terms-title" {...form.register("title")} />
          </FormField>
          <ClausesField form={form} />
          <FormField label="Status" htmlFor="terms-is-active">
            <label className="flex min-h-[42px] items-center gap-3 text-sm font-medium text-slate-700">
              <input
                id="terms-is-active"
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300"
                {...form.register("isActive", {
                  onChange: (event) => {
                    form.setValue("isActive", event.currentTarget.checked, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  },
                })}
              />
              <span>Active</span>
            </label>
          </FormField>
          {requestSection}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} disabled={submitDisabled}>
              {submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ClausesField({ form }: { form: UseFormReturn<TermsFormValues> }) {
  const clausesField = form.register("clausesText", {
    onChange: (event) => {
      const nextValue = formatClausesEditorText(event.target.value);
      event.target.value = nextValue;
      form.setValue("clausesText", nextValue, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
  });

  function handleClausesKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    event.preventDefault();

    const textarea = event.currentTarget;
    const selectionStart = textarea.selectionStart;
    const selectionEnd = textarea.selectionEnd;
    const nextValue = formatClausesEditorText(`${textarea.value.slice(0, selectionStart)}\n- ${textarea.value.slice(selectionEnd)}`);
    const nextCursorPosition = selectionStart + 3;

    textarea.value = nextValue;
    form.setValue("clausesText", nextValue, {
      shouldDirty: true,
      shouldValidate: true,
    });

    window.requestAnimationFrame(() => {
      textarea.setSelectionRange(nextCursorPosition, nextCursorPosition);
    });
  }

  return (
    <FormField label="Clauses" htmlFor="terms-clauses" error={form.formState.errors.clausesText?.message} required>
      <textarea
        id="terms-clauses"
        rows={8}
        className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10"
        placeholder="Goods details must be verified before dispatch."
        {...clausesField}
        onKeyDown={handleClausesKeyDown}
        onFocus={(event) => {
          if (!event.currentTarget.value.trim()) {
            event.currentTarget.value = "- ";
            form.setValue("clausesText", "- ", {
              shouldDirty: true,
              shouldValidate: true,
            });
          }
        }}
      />
    </FormField>
  );
}
