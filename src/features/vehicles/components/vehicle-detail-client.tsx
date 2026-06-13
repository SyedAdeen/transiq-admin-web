"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useVehicleQuery } from "@/features/vehicles/hooks";
import type { VehicleBiltySummary } from "@/features/vehicles/types";
import { getVehicleTypeName } from "@/features/vehicles/utils/vehicle-types";
import { WorkflowSection } from "@/features/workflow/components/workflow-section";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic, formatDate, formatStatusLabel } from "@/lib/utils/format";

const activeBiltyStatuses = new Set(["CREATED", "IN_TRANSIT"]);

function getBiltyTimestamp(bilty: VehicleBiltySummary) {
  const value = bilty.updatedAt ?? bilty.createdAt;

  if (!value) {
    return 0;
  }

  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getLatestActiveBilty(bilties?: VehicleBiltySummary[]) {
  return [...(bilties ?? [])]
    .filter((bilty) => bilty.status && activeBiltyStatuses.has(bilty.status))
    .sort((first, second) => getBiltyTimestamp(second) - getBiltyTimestamp(first))[0];
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</dt>
      <dd className="mt-2 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function VehicleImageCard({ label, src }: { label: string; src?: string | null }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <div className="mt-3">
        {src ? (
          <Image
            src={src}
            alt={label}
            width={640}
            height={420}
            unoptimized
            className="h-56 w-full rounded-2xl border border-[var(--color-border)] bg-white object-contain p-3"
          />
        ) : (
          <div className="flex h-56 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white text-sm text-slate-500">
            No image available
          </div>
        )}
      </div>
    </div>
  );
}

export function VehicleDetailClient({ vehicleId }: { vehicleId: string }) {
  const vehicleQuery = useVehicleQuery(vehicleId);

  if (vehicleQuery.isLoading) {
    return <LoadingState label="Loading vehicle details..." />;
  }

  if (vehicleQuery.isError) {
    return <ErrorState description={getErrorMessage(vehicleQuery.error)} onRetry={() => vehicleQuery.refetch()} />;
  }

  const vehicle = vehicleQuery.data;

  if (!vehicle) {
    return <ErrorState description="Vehicle details are unavailable right now." />;
  }

  const latestActiveBilty = getLatestActiveBilty(vehicle.bilties);
  const workflowStatus = vehicle.workflowStatus ?? vehicle.approvalStatus ?? vehicle.ready;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <PageHeader
          eyebrow="Fleet registry"
          title={vehicle.vehicleNumber}
          description="Review vehicle records, registration details, assignment status, and uploaded registration card images."
        />
        <div className="flex flex-wrap gap-3">
          <Link href={`/vehicles/${vehicle.id}`} className={`${buttonVariants()} !text-white hover:!text-white visited:!text-white`}>
            Edit vehicle
          </Link>
        </div>
      </div>

      <WorkflowSection entityType="VEHICLE" entityId={vehicle.id} status={workflowStatus} />
      {vehicle.workflowStatus === "REJECTED" || vehicle.approvalStatus === "REJECTED" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {vehicle.latestRejectionRemarks ?? vehicle.rejectionRemarks ?? "Rejected. Review remarks before resubmitting."}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <VehicleImageCard label="Registration Card Front" src={vehicle.registrationCardFrontUrl} />
        <VehicleImageCard label="Registration Card Back" src={vehicle.registrationCardBackUrl} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Vehicle Details</h2>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <Detail label="Registration number" value={vehicle.vehicleNumber} />
            <Detail label="Vehicle type" value={getVehicleTypeName(vehicle)} />
            <Detail label="Ready to move" value={formatStatusLabel(vehicle.ready)} />
            <Detail label="Remarks" value={vehicle.remarks ?? "N/A"} />
            <Detail label="Make" value={vehicle.make ?? "N/A"} />
            <Detail label="Maker name" value={vehicle.makerName ?? "N/A"} />
            <Detail label="Color" value={vehicle.color ?? "N/A"} />
            <Detail label="Seating capacity" value={vehicle.seatingCapacity ?? "N/A"} />
            <Detail label="Horse power/CC" value={vehicle.horsePowerCc ?? "N/A"} />
            <Detail label="Manufacturing year" value={vehicle.manufacturingYear ?? "N/A"} />
            <Detail label="Fuel type" value={vehicle.fuelType ?? "N/A"} />
            <Detail label="Fuel capacity" value={vehicle.fuelCapacity ?? "N/A"} />
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Registration Details</h2>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <Detail label="Ownership" value={vehicle.companyName ? "Company vehicle" : "Independent vehicle"} />
            <Detail label="Company name" value={vehicle.companyName ?? "N/A"} />
            <Detail label="Owner name" value={vehicle.ownerName ?? "N/A"} />
            <Detail label="Father/husband name" value={vehicle.fatherHusbandName ?? "N/A"} />
            <Detail label="CNIC" value={formatCnic(vehicle.cnic) || "N/A"} />
            <Detail label="Engine number" value={vehicle.engineNumber ?? "N/A"} />
            <Detail label="Chassis number" value={vehicle.chassisNumber ?? "N/A"} />
            <Detail label="Import/purchase date" value={formatDate(vehicle.importPurchaseDate)} />
            <Detail label="Registration date" value={formatDate(vehicle.registrationDate)} />
            <Detail label="Tax paid lifetime" value={vehicle.taxPaidLifetime ? "Yes" : "No"} />
            <Detail label="Tax paid up to" value={vehicle.taxPaidLifetime ? "Lifetime" : formatDate(vehicle.taxPaidUpTo)} />
            <Detail label="Created at" value={formatDate(vehicle.createdAt)} />
            <Detail label="Updated at" value={formatDate(vehicle.updatedAt)} />
          </dl>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-slate-950">Assignment</h2>
        <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Assigned driver" value={vehicle.driver?.name ?? "N/A"} />
          <Detail label="Driver phone" value={vehicle.driver?.phoneNumber ?? "N/A"} />
          <Detail label="Active bilty" value={latestActiveBilty?.biltyNumber ?? "N/A"} />
          <Detail label="Bilty status" value={latestActiveBilty?.status ? formatStatusLabel(latestActiveBilty.status) : "N/A"} />
        </dl>
      </Card>
    </div>
  );
}
