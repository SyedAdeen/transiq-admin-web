"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/feedback/toast-provider";
import { BiltyForm } from "@/features/bilty/components/bilty-form";
import { useCreateBiltyMutation, useNextBiltyNumberQuery } from "@/features/bilty/hooks";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import { transformBiltyFormValuesToPayload, type NormalizedTransportType } from "@/features/bilty/utils/bilty-form";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";

export function BiltyCreateClient() {
  const router = useRouter();
  const mutation = useCreateBiltyMutation();
  const nextNumberQuery = useNextBiltyNumberQuery();
  const { pushToast } = useToast();
  const defaultValues = useMemo(
    () => ({ biltyNumber: nextNumberQuery.data?.biltyNumber ?? "" }),
    [nextNumberQuery.data?.biltyNumber],
  );

  async function handleSubmit(values: BiltyFormValues, transportType?: NormalizedTransportType) {
    try {
      await mutation.mutateAsync(transformBiltyFormValuesToPayload(values, transportType));
      pushToast({ title: "Bilty created", tone: "success" });
      router.push(APP_ROUTES.bilty);
    } catch (error) {
      pushToast({ title: getErrorMessage(error, "Unable to create bilty"), tone: "error" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shipment movement"
        title="Create bilty"
        description="Issue a new bilty with a vehicle, driver, and route assignment."
      />
      <Card>
        <BiltyForm
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          loading={mutation.isPending}
        />
      </Card>
    </div>
  );
}
