"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { useDriverQuery } from "@/features/drivers/hooks";
import { WorkflowSection } from "@/features/workflow/components/workflow-section";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic, formatDate, formatPakPhoneNumber, formatStatusLabel } from "@/lib/utils/format";

function formatBloodGroup(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  const bloodGroupMap: Record<string, string> = {
    A_POS: "A+",
    A_NEG: "A-",
    B_POS: "B+",
    B_NEG: "B-",
    AB_POS: "AB+",
    AB_NEG: "AB-",
    O_POS: "O+",
    O_NEG: "O-",
  };

  return bloodGroupMap[value] ?? value;
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</dt>
      <dd className="mt-2 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function DriverImageCard({ label, src }: { label: string; src?: string | null }) {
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

export function DriverDetailClient({ driverId }: { driverId: string }) {
  const driverQuery = useDriverQuery(driverId);

  if (driverQuery.isLoading) {
    return <LoadingState label="Loading driver details..." />;
  }

  if (driverQuery.isError) {
    return <ErrorState description={getErrorMessage(driverQuery.error)} onRetry={() => driverQuery.refetch()} />;
  }

  const driver = driverQuery.data;

  if (!driver) {
    return <ErrorState description="Driver details are unavailable right now." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white">
            {driver.latestPicture ? (
              <Image
                src={driver.latestPicture}
                alt={driver.name}
                width={112}
                height={112}
                unoptimized
                className="h-24 w-24 object-cover lg:h-28 lg:w-28"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center bg-[var(--color-surface-muted)] text-sm text-slate-500 lg:h-28 lg:w-28">
                N/A
              </div>
            )}
          </div>
          <PageHeader
            eyebrow="Driver registry"
            title={driver.name}
            description="Review personal records, license details, emergency information, and uploaded driver images."
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/drivers/${driver.id}`} className={`${buttonVariants()} !text-white hover:!text-white visited:!text-white`}>
            Edit driver
          </Link>
        </div>
      </div>

      <WorkflowSection entityType="DRIVER" entityId={driver.id} status={driver.workflowStatus ?? driver.approvalStatus ?? driver.status} />
      {driver.workflowStatus === "REJECTED" || driver.approvalStatus === "REJECTED" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {driver.latestRejectionRemarks ?? driver.rejectionRemarks ?? "Rejected. Review remarks before resubmitting."}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <DriverImageCard label="ID Card Front" src={driver.idCardFrontImage} />
        <DriverImageCard label="ID Card Back" src={driver.idCardBackImage} />
        <DriverImageCard label="License Front" src={driver.licenseFrontImage} />
        <DriverImageCard label="License Back" src={driver.licenseBackImage} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Personal Details</h2>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <Detail label="Name" value={driver.name} />
            <Detail label="Father name" value={driver.fatherName} />
            <Detail label="CNIC" value={formatCnic(driver.cnic)} />
            <Detail label="Phone number" value={formatPakPhoneNumber(driver.phoneNumber)} />
            <Detail label="Gender" value={formatStatusLabel(driver.gender)} />
            {/* <Detail label="Relation type" value={driver.relationType ? formatStatusLabel(driver.relationType) : "N/A"} /> */}
            <Detail label="Date of birth" value={formatDate(driver.dateOfBirth)} />
            <Detail label="ID issue date" value={formatDate(driver.idIssueDate)} />
            <Detail label="ID expiry date" value={formatDate(driver.idExpiryDate)} />
            <Detail label="Current address" value={driver.currentAddress ?? "N/A"} />
            <Detail label="Permanent address" value={driver.permanentAddress ?? "N/A"} />
            <Detail label="Emergency contact number" value={formatPakPhoneNumber(driver.emergencyContactNumber) || "N/A"} />
            <Detail label="Emergency relation" value={driver.emergencyRelation ? formatStatusLabel(driver.emergencyRelation) : "N/A"} />
            <Detail label="Emergency contact name" value={driver.emergencyContactName ?? "N/A"} />
            <Detail label="Created at" value={formatDate(driver.createdAt)} />
            <Detail label="Updated at" value={formatDate(driver.updatedAt)} />
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-950">License Details</h2>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <Detail label="License number" value={driver.licenseNumber} />
            <Detail label="Height (ft)" value={driver.height ?? "N/A"} />
            <Detail label="Blood group" value={formatBloodGroup(driver.bloodGroup)} />
            <Detail label="License issue date" value={formatDate(driver.licenseIssueDate)} />
            <Detail label="License expiry date" value={formatDate(driver.licenseExpiryDate)} />
            <Detail label="Licensing authority" value={driver.licensingAuthority ?? "N/A"} />
            <Detail
              label="Approved vehicle types"
              value={driver.approvedVehicleTypes?.length ? driver.approvedVehicleTypes.join(", ") : "N/A"}
            />
          </dl>
        </Card>
      </div>
    </div>
  );
}
