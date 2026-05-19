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
import type { Vehicle, VehiclePayload } from "@/features/vehicles/types";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";
import { useToastError } from "@/hooks/use-toast-error";

function isFile(value: VehicleFormValues["registrationCardFront"]): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

function toIsoDateString(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

function mapVehicleToFormValues(vehicle?: Vehicle): Partial<VehicleFormValues> | undefined {
  if (!vehicle) {
    return undefined;
  }

  return {
    vehicleNumber: vehicle.vehicleNumber,
    type: vehicle.type,
    driverId: vehicle.driverId ?? vehicle.driver?.id ?? "",
    registrationCardFront: vehicle.registrationCardFrontUrl ?? "",
    registrationCardBack: vehicle.registrationCardBackUrl ?? "",
    ownerName: vehicle.ownerName ?? "",
    fatherHusbandName: vehicle.fatherHusbandName ?? "",
    cnic: vehicle.cnic ?? "",
    engineNumber: vehicle.engineNumber ?? "",
    chassisNumber: vehicle.chassisNumber ?? "",
    importPurchaseDate: vehicle.importPurchaseDate ?? "",
    registrationDate: vehicle.registrationDate ?? "",
    make: vehicle.make ?? "",
    seatingCapacity: vehicle.seatingCapacity?.toString() ?? "",
    makerName: vehicle.makerName ?? "",
    horsePowerCc: vehicle.horsePowerCc?.toString() ?? "",
    bodyType: vehicle.bodyType ?? "",
    manufacturingYear: vehicle.manufacturingYear?.toString() ?? "",
    color: vehicle.color ?? "",
    fuelCapacity: vehicle.fuelCapacity?.toString() ?? "",
    taxPaidUpTo: vehicle.taxPaidUpTo ?? "",
    taxPaidLifetime: Boolean(vehicle.taxPaidLifetime),
  };
}

function mapVehicleFormValuesToPayload(values: VehicleFormValues): VehiclePayload {
  return {
    vehicleNumber: values.vehicleNumber.trim(),
    type: values.type,
    driverId: values.driverId || undefined,
    registrationCardFront: isFile(values.registrationCardFront) ? values.registrationCardFront : undefined,
    registrationCardBack: isFile(values.registrationCardBack) ? values.registrationCardBack : undefined,
    ownerName: values.ownerName.trim(),
    fatherHusbandName: values.fatherHusbandName.trim(),
    cnic: values.cnic.replace(/\D/g, ""),
    engineNumber: values.engineNumber.trim(),
    chassisNumber: values.chassisNumber.trim(),
    importPurchaseDate: toIsoDateString(values.importPurchaseDate),
    registrationDate: toIsoDateString(values.registrationDate),
    make: values.make.trim(),
    seatingCapacity: Number(values.seatingCapacity),
    makerName: values.makerName.trim(),
    horsePowerCc: values.horsePowerCc,
    bodyType: values.bodyType.trim(),
    manufacturingYear: Number(values.manufacturingYear),
    color: values.color.trim(),
    fuelCapacity: values.fuelCapacity,
    taxPaidUpTo: values.taxPaidLifetime ? undefined : toIsoDateString(values.taxPaidUpTo),
    taxPaidLifetime: values.taxPaidLifetime,
  };
}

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
      const payload = mapVehicleFormValuesToPayload(values);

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
          defaultValues={mapVehicleToFormValues(detailQuery.data)}
          onSubmit={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Card>
    </div>
  );
}
