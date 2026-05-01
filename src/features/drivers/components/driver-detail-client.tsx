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
            width={240}
            height={180}
            unoptimized
            className="h-44 w-full rounded-2xl border border-[var(--color-border)] bg-white object-cover"
          />
        ) : (
          <div className="flex h-44 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white text-sm text-slate-500">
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
      <PageHeader
        eyebrow="Driver registry"
        title={driver.name}
        description="Review personal records, license details, emergency information, and uploaded driver images."
        actions={
          <Link href={`/drivers/${driver.id}`} className={`${buttonVariants()} !text-white hover:!text-white visited:!text-white`}>
            Edit driver
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <DriverImageCard label="ID Card Front" src={driver.idCardFrontImage} />
        <DriverImageCard label="ID Card Back" src={driver.idCardBackImage} />
        <DriverImageCard label="Latest Picture" src={driver.latestPicture} />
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
            <Detail label="Emergency contact number" value={driver.emergencyContactNumber ?? "N/A"} />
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
