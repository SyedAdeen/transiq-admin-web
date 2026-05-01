"use client";

import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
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
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";
import { useToast } from "@/components/feedback/toast-provider";
import { useToastError } from "@/hooks/use-toast-error";

export function DriverEditorClient({ driverId }: { driverId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(driverId);
  const createMutation = useCreateDriverMutation();
  const updateMutation = useUpdateDriverMutation(driverId ?? "");
  const detailQuery = useDriverQuery(driverId ?? "");
  const { pushToast } = useToast();
  const showError = useToastError();

  async function handleSubmit(values: DriverFormValues) {
    const payload = mapDriverFormValuesToPayload(values);

    try {
      if (isEdit && driverId) {
        await updateMutation.mutateAsync(payload);
        pushToast({ title: "Driver updated", tone: "success" });
      } else {
        await createMutation.mutateAsync(payload);
        pushToast({ title: "Driver created", tone: "success" });
      }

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
      <Card>
        <DriverForm
          defaultValues={mapDriverToFormValues(detailQuery.data)}
          onSubmit={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Card>
    </div>
  );
}
