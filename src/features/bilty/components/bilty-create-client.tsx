"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/feedback/toast-provider";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { BiltyForm } from "@/features/bilty/components/bilty-form";
import { useCreateBiltyMutation, useNextBiltyNumberQuery } from "@/features/bilty/hooks";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import { transformBiltyFormValuesToPayload, type NormalizedTransportType } from "@/features/bilty/utils/bilty-form";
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
  const requiresReviewRequest = userRole === "admin" || userRole === "operator";
  const [verifierId, setVerifierId] = useState("");
  const [approverId, setApproverId] = useState("");
  const { pushToast } = useToast();
  const defaultValues = useMemo(
    () => ({ biltyNumber: nextNumberQuery.data?.biltyNumber ?? "" }),
    [nextNumberQuery.data?.biltyNumber],
  );

  async function handleSubmit(values: BiltyFormValues, transportType?: NormalizedTransportType) {
    try {
      if (requiresReviewRequest && (!verifierId || !approverId)) {
        pushToast({ title: "Select verifier and approver before sending the request.", tone: "error" });
        return;
      }

      const bilty = await mutation.mutateAsync(transformBiltyFormValuesToPayload(values, transportType));

      if (requiresReviewRequest) {
        await submitBilty(bilty.id, { verifierId, approverId });
        queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("BILTY", bilty.id) });
        queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }

      pushToast({ title: requiresReviewRequest ? "Bilty request sent" : "Bilty created", tone: "success" });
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
          submitLabel={requiresReviewRequest ? "Send Request" : "Create bilty"}
          requestSection={
            requiresReviewRequest ? (
              <BiltyRequestFields
                verifierId={verifierId}
                approverId={approverId}
                onVerifierChange={setVerifierId}
                onApproverChange={setApproverId}
              />
            ) : undefined
          }
          submitDisabled={requiresReviewRequest && (!verifierId || !approverId)}
        />
      </Card>
    </div>
  );
}
