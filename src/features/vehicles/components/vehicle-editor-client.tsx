"use client";

import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/feedback/toast-provider";
import { VehicleForm } from "@/features/vehicles/components/vehicle-form";
import {
  useCreateVehicleMutation,
  useUpdateVehicleMutation,
  useVehicleQuery,
} from "@/features/vehicles/hooks";
import type { VehicleFormValues } from "@/features/vehicles/schemas/vehicle-schema";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";
import { useToastError } from "@/hooks/use-toast-error";

export function VehicleEditorClient({ vehicleId }: { vehicleId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(vehicleId);
  const detailQuery = useVehicleQuery(vehicleId ?? "");
  const createMutation = useCreateVehicleMutation();
  const updateMutation = useUpdateVehicleMutation(vehicleId ?? "");
  const { pushToast } = useToast();
  const showError = useToastError();

  async function handleSubmit(values: VehicleFormValues) {
    try {
      const payload = { ...values, driverId: values.driverId || undefined };

      if (isEdit && vehicleId) {
        await updateMutation.mutateAsync(payload);
        pushToast({ title: "Vehicle updated", tone: "success" });
      } else {
        await createMutation.mutateAsync(payload);
        pushToast({ title: "Vehicle created", tone: "success" });
      }

      router.push(APP_ROUTES.vehicles);
    } catch (error) {
      showError(error, isEdit ? "Unable to update vehicle" : "Unable to create vehicle");
    }
  }

  if (isEdit && detailQuery.isLoading) {
    return <LoadingState label="Loading vehicle..." />;
  }

  if (isEdit && detailQuery.isError) {
    return <ErrorState description={getErrorMessage(detailQuery.error)} onRetry={() => detailQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet registry"
        title={isEdit ? "Edit vehicle" : "Create vehicle"}
        description="Use a consistent vehicle form for new records and existing fleet updates."
      />
      <Card>
        <VehicleForm
          defaultValues={{
            vehicleNumber: detailQuery.data?.vehicleNumber,
            type: detailQuery.data?.type,
            driverId: detailQuery.data?.driverId ?? detailQuery.data?.driver?.id ?? "",
          }}
          onSubmit={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Card>
    </div>
  );
}
