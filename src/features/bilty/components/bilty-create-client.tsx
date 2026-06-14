"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/feedback/toast-provider";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { BiltyForm } from "@/features/bilty/components/bilty-form";
import { useCreateBiltyMutation, useNextBiltyNumberQuery } from "@/features/bilty/hooks";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import {
  createBiltyDraftStorageKey,
  transformBiltyFormValuesToPayload,
  type NormalizedTransportType,
} from "@/features/bilty/utils/bilty-form";
import { BiltyRequestFields } from "@/features/workflow/components/reviewer-request-fields";
import { submitBilty } from "@/features/workflow/api";
import { APP_ROUTES } from "@/lib/constants/routes";
import { queryKeys } from "@/lib/constants/query-keys";
import { getErrorMessage } from "@/lib/utils/errors";

export function BiltyCreateClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useCreateBiltyMutation();
  const nextNumberQuery = useNextBiltyNumberQuery();
  const userRole = useAuthStore((state) => state.user?.role);
  const requestMode = userRole === "operator" ? "VERIFY" : userRole === "admin" ? "APPROVE" : null;
  const requiresReviewRequest = Boolean(requestMode);
  const [reviewerId, setReviewerId] = useState("");
  const { pushToast } = useToast();
  const defaultValues = useMemo(
    () => ({ biltyNumber: nextNumberQuery.data?.biltyNumber ?? "" }),
    [nextNumberQuery.data?.biltyNumber],
  );

  async function handleSubmit(values: BiltyFormValues, transportType?: NormalizedTransportType) {
    try {
      if (requiresReviewRequest && !reviewerId) {
        pushToast({ title: `Select ${requestMode === "VERIFY" ? "a verifier" : "an approver"} before sending the request.`, tone: "error" });
        return;
      }

      const bilty = await mutation.mutateAsync(transformBiltyFormValuesToPayload(values, transportType));
      window.localStorage.removeItem(createBiltyDraftStorageKey);

      if (requestMode) {
        const response = await submitBilty(
          bilty.id,
          requestMode === "VERIFY" ? { verifierId: reviewerId } : { approverId: reviewerId },
        );
        queryClient.setQueryData(queryKeys.bilty.detail(bilty.id), response.bilty);
        queryClient.setQueryData(queryKeys.workflow.detail("BILTY", bilty.id), response.workflow);
        queryClient.invalidateQueries({ queryKey: queryKeys.bilty.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.bilty.detail(bilty.id) });
        queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("BILTY", bilty.id) });
        queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }

      pushToast({ title: requestMode === "VERIFY" ? "Bilty sent for verification" : requestMode === "APPROVE" ? "Bilty approval requested" : "Bilty created", tone: "success" });
      router.push(APP_ROUTES.bilty);
    } catch (error) {
      pushToast({ title: getErrorMessage(error, "Unable to create bilty"), tone: "error" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create bilty"
        description="Issue a new bilty with a vehicle, driver, and route assignment."
      />
      <Card>
        <BiltyForm
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          loading={mutation.isPending}
          submitLabel={requestMode === "VERIFY" ? "Send for Verification" : requestMode === "APPROVE" ? "Request Approval" : "Create bilty"}
          draftStorageKey={createBiltyDraftStorageKey}
          requestSection={
            requestMode ? (
              <BiltyRequestFields
                mode={requestMode}
                reviewerId={reviewerId}
                onReviewerChange={setReviewerId}
              />
            ) : undefined
          }
          submitDisabled={requiresReviewRequest && !reviewerId}
        />
      </Card>
    </div>
  );
}
