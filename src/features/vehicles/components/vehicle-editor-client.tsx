"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/feedback/toast-provider";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { VehicleForm } from "@/features/vehicles/components/vehicle-form";
import { ReviewerRequestField } from "@/features/workflow/components/reviewer-request-fields";
import { WorkflowSection } from "@/features/workflow/components/workflow-section";
import { resubmitReview, submitReview } from "@/features/workflow/api";
import { formatActorName, getWorkflowAssignee, getWorkflowAssigneeId } from "@/features/workflow/utils";
import {
  useCreateVehicleMutation,
  useUpdateVehicleMutation,
  useVehicleQuery,
} from "@/features/vehicles/hooks";
import type { VehicleFormValues } from "@/features/vehicles/schemas/vehicle-schema";
import type { Vehicle, VehiclePayload } from "@/features/vehicles/types";
import { APP_ROUTES } from "@/lib/constants/routes";
import { queryKeys } from "@/lib/constants/query-keys";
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
    vehicleTypeId: vehicle.vehicleTypeId ?? "",
    type: vehicle.vehicleType?.name ?? vehicle.type ?? "",
    ready: vehicle.ready ?? "no",
    remarks: vehicle.remarks ?? "",
    registrationCardFront: vehicle.registrationCardFrontUrl ?? "",
    registrationCardBack: vehicle.registrationCardBackUrl ?? "",
    ownershipType: vehicle.companyName ? "company" : "independent",
    companyName: vehicle.companyName ?? "",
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
    manufacturingYear: vehicle.manufacturingYear?.toString() ?? "",
    color: vehicle.color ?? "",
    fuelType: vehicle.fuelType ?? undefined,
    fuelCapacity: vehicle.fuelCapacity?.toString() ?? "",
    taxPaidUpTo: vehicle.taxPaidUpTo ?? "",
    taxPaidLifetime: Boolean(vehicle.taxPaidLifetime),
  };
}

function mapVehicleFormValuesToPayload(values: VehicleFormValues): VehiclePayload {
  return {
    vehicleNumber: values.vehicleNumber.trim(),
    vehicleTypeId: values.vehicleTypeId,
    type: values.type.trim() || null,
    ready: values.ready,
    remarks: values.ready === "no" ? values.remarks.trim() || null : null,
    registrationCardFront: isFile(values.registrationCardFront) ? values.registrationCardFront : undefined,
    registrationCardBack: isFile(values.registrationCardBack) ? values.registrationCardBack : undefined,
    companyName: values.ownershipType === "company" ? values.companyName.trim() : null,
    ownerName: values.ownershipType === "independent" ? values.ownerName.trim() : null,
    fatherHusbandName: values.ownershipType === "independent" ? values.fatherHusbandName.trim() : null,
    cnic: values.ownershipType === "independent" ? values.cnic.replace(/\D/g, "") : null,
    engineNumber: values.engineNumber.trim(),
    chassisNumber: values.chassisNumber.trim(),
    importPurchaseDate: toIsoDateString(values.importPurchaseDate),
    registrationDate: toIsoDateString(values.registrationDate),
    make: values.make.trim(),
    seatingCapacity: Number(values.seatingCapacity),
    makerName: values.makerName.trim(),
    horsePowerCc: values.horsePowerCc,
    manufacturingYear: Number(values.manufacturingYear),
    color: values.color.trim(),
    fuelType: values.fuelType,
    fuelCapacity: values.fuelCapacity,
    taxPaidUpTo: values.taxPaidLifetime ? undefined : toIsoDateString(values.taxPaidUpTo),
    taxPaidLifetime: values.taxPaidLifetime,
  };
}

export function VehicleEditorClient({ vehicleId }: { vehicleId?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(vehicleId);
  const userRole = useAuthStore((state) => state.user?.role);
  const requiresReviewRequest = userRole === "admin" || userRole === "operator";
  const [reviewerId, setReviewerId] = useState("");
  const detailQuery = useVehicleQuery(vehicleId ?? "");
  const createMutation = useCreateVehicleMutation();
  const updateMutation = useUpdateVehicleMutation(vehicleId ?? "");
  const { pushToast } = useToast();
  const showError = useToastError();
  const lockedReviewerId = getWorkflowAssigneeId(detailQuery.data);
  const lockedReviewerName = formatActorName(getWorkflowAssignee(detailQuery.data));
  const isPendingReview = detailQuery.data?.approvalStatus === "PENDING_REVIEW" || detailQuery.data?.workflowStatus === "PENDING_REVIEW";
  const reviewerLocked = Boolean(isEdit && isPendingReview && lockedReviewerId);

  useEffect(() => {
    if (lockedReviewerId) {
      setReviewerId(lockedReviewerId);
    }
  }, [lockedReviewerId]);

  async function handleSubmit(values: VehicleFormValues) {
    try {
      if (requiresReviewRequest && !reviewerId) {
        pushToast({ title: "Select a reviewer before sending the request.", tone: "error" });
        return;
      }

      const payload = mapVehicleFormValuesToPayload(values);
      const wasRejected = detailQuery.data?.workflowStatus === "REJECTED" || detailQuery.data?.approvalStatus === "REJECTED";
      let savedVehicleId = vehicleId;

      if (isEdit && vehicleId) {
        const vehicle = await updateMutation.mutateAsync(payload);
        savedVehicleId = vehicle.id;
      } else {
        const vehicle = await createMutation.mutateAsync(payload);
        savedVehicleId = vehicle.id;
      }

      if (requiresReviewRequest && savedVehicleId && !reviewerLocked) {
        if (wasRejected) {
          await resubmitReview("vehicles", savedVehicleId, reviewerId);
        } else {
          await submitReview("vehicles", savedVehicleId, reviewerId);
        }
        queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("VEHICLE", savedVehicleId) });
        queryClient.invalidateQueries({ queryKey: ["workflow", "my-reviews"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }

      pushToast({ title: requiresReviewRequest ? "Vehicle request sent" : isEdit ? "Vehicle updated" : "Vehicle created", tone: "success" });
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
      {isEdit && detailQuery.data ? (
        <WorkflowSection
          entityType="VEHICLE"
          entityId={detailQuery.data.id}
          status={detailQuery.data.workflowStatus ?? detailQuery.data.approvalStatus ?? detailQuery.data.ready}
        />
      ) : null}
      {detailQuery.data?.workflowStatus === "REJECTED" || detailQuery.data?.approvalStatus === "REJECTED" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {detailQuery.data.latestRejectionRemarks ?? detailQuery.data.rejectionRemarks ?? "Rejected. Review remarks before resubmitting."}
        </div>
      ) : null}
      <Card>
        <VehicleForm
          defaultValues={mapVehicleToFormValues(detailQuery.data)}
          onSubmit={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
          requestSection={
            requiresReviewRequest ? (
              <ReviewerRequestField
                entityType="VEHICLE"
                reviewerId={reviewerId}
                onReviewerChange={setReviewerId}
                locked={reviewerLocked}
                lockedReviewerName={lockedReviewerName}
              />
            ) : undefined
          }
          submitLabel={requiresReviewRequest ? "Send Request" : "Save vehicle"}
          submitDisabled={requiresReviewRequest && !reviewerId}
        />
      </Card>
    </div>
  );
}
