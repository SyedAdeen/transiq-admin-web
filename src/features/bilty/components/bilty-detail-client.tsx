"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/feedback/toast-provider";
import { useBiltyQuery, useUpdateBiltyStatusMutation } from "@/features/bilty/hooks";
import type { Bilty } from "@/features/bilty/types";
import {
  biltyStatusSchema,
  type BiltyStatusFormValues,
} from "@/features/bilty/schemas/bilty-schema";
import {
  formatBiltyCurrencyAmount,
  formatBiltyDateOnly,
  getBiltyCompanyName,
} from "@/features/bilty/utils/bilty-form";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate, formatPakPhoneNumber } from "@/lib/utils/format";
import { useToastError } from "@/hooks/use-toast-error";

const statusOptions = ["CREATED", "IN_TRANSIT", "DELIVERED", "CANCELLED"];

export function BiltyDetailClient({ biltyId }: { biltyId: string }) {
  const biltyQuery = useBiltyQuery(biltyId);
  const statusMutation = useUpdateBiltyStatusMutation(biltyId);
  const { pushToast } = useToast();
  const showError = useToastError();
  const form = useForm<BiltyStatusFormValues>({
    resolver: zodResolver(biltyStatusSchema),
    values: {
      status: biltyQuery.data?.status ?? "pending",
    },
  });

  async function handleStatusUpdate(values: BiltyStatusFormValues) {
    try {
      await statusMutation.mutateAsync(values);
      pushToast({ title: "Status updated", tone: "success" });
    } catch (error) {
      showError(error, "Unable to update status");
    }
  }

  if (biltyQuery.isLoading) {
    return <LoadingState label="Loading bilty details..." />;
  }

  if (biltyQuery.isError) {
    return <ErrorState description={getErrorMessage(biltyQuery.error)} onRetry={() => biltyQuery.refetch()} />;
  }

  const bilty = biltyQuery.data;
  const companyName = getBiltyCompanyName();

  if (!bilty) {
    return <ErrorState description="Bilty details are unavailable right now." />;
  }

  const transportDetailItems = getTransportDetailSection(bilty);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shipment movement"
        title={bilty.biltyNumber ? `Bilty ${bilty.biltyNumber}` : "Bilty details"}
        description="Review route details, assignment information, and shipment progress."
        actions={
          bilty.qrCode ? (
            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-3">
              <Image
                src={bilty.qrCode}
                alt={`QR code for ${bilty.biltyNumber ?? "this bilty"}`}
                width={128}
                height={128}
                className="h-28 w-28 rounded-xl border border-[var(--color-border)] bg-white p-2 object-contain"
              />
            </div>
          ) : null
        }
      />

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Status</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Keep movement visibility current for dispatch and delivery teams.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 lg:min-w-[320px]">
            <div>
              <p className="text-sm font-semibold text-[var(--color-primary)]">Current status</p>
              <div className="mt-3">
                <StatusBadge status={bilty.status} />
              </div>
            </div>
            <form className="space-y-4" onSubmit={form.handleSubmit(handleStatusUpdate)}>
              <Select {...form.register("status")}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
              <p className="min-h-5 text-xs text-rose-600">{form.formState.errors.status?.message ?? " "}</p>
              <Button type="submit" loading={statusMutation.isPending}>
                Update status
              </Button>
            </form>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Bilty details</h2>
            <p className="text-sm text-slate-500">{formatDate(bilty.createdAt)}</p>
          </div>
          <p className="text-sm leading-6 text-slate-600">
            View shipment information, assignment records, financial values, and delivery timeline in one place.
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <DetailSection
            title="Header"
            items={[
              { label: "Company Name", value: companyName },
              { label: "Bilty Number", value: bilty.biltyNumber ?? bilty.id },
              { label: "Date", value: formatBiltyDateOnly(bilty.date ?? bilty.createdAt) },
            ]}
          />
          <DetailSection
            title="Transport Info"
            items={[
              { label: "Vehicle Number", value: bilty.vehicle?.vehicleNumber ?? "N/A" },
              { label: "Vehicle Type", value: bilty.vehicle?.type ?? "N/A" },
              { label: "Driver Name", value: bilty.driver?.name ?? "N/A" },
              { label: "Driver Mobile", value: formatPakPhoneNumber(bilty.driver?.phoneNumber) || "N/A" },
              { label: "Driver License", value: bilty.driver?.licenseNumber ?? "N/A" },
            ]}
          />
          {transportDetailItems ? <DetailSection title="Transport Details" items={transportDetailItems} /> : null}
          <DetailSection
            title="Route"
            items={[
              { label: "Origin", value: bilty.origin },
              { label: "Destination", value: bilty.destination },
              { label: "Route", value: bilty.route ?? "N/A" },
            ]}
          />
          <DetailSection
            title="Sender / Receiver"
            items={[
              { label: "Sender Name", value: bilty.senderName ?? "N/A" },
              { label: "Sender Phone", value: formatPakPhoneNumber(bilty.senderPhoneNumber) || "N/A" },
              { label: "Receiver Name", value: bilty.receiverName ?? "N/A" },
              { label: "Receiver Phone", value: formatPakPhoneNumber(bilty.receiverPhoneNumber) || "N/A" },
            ]}
          />
          <DetailSection
            title="Goods"
            items={[
              { label: "Serial Number", value: bilty.serialNumber ?? "N/A" },
              { label: "Particular", value: <ParticularList value={bilty.particular} /> },
              { label: "Factor", value: bilty.factor ?? "N/A" },
              { label: "Quantity", value: bilty.quantity?.toString() ?? "N/A" },
              { label: "Weight", value: bilty.weightTotal?.toString() ?? "N/A" },
              { label: "Total Fare", value: formatBiltyCurrencyAmount(bilty.totalFare, bilty.currency) },
            ]}
          />
          <DetailSection
            title="Financial"
            items={[
              { label: "Advance Received", value: formatBiltyCurrencyAmount(bilty.advanceReceived, bilty.currency) },
              {
                label: "Balance Receivable",
                value: formatBiltyCurrencyAmount(bilty.balanceReceivable, bilty.currency),
              },
              { label: "Currency", value: bilty.currency ?? "N/A" },
            ]}
          />
          <DetailSection
            title="Timeline"
            items={[
              { label: "Issue Date & Time", value: formatDate(bilty.issueDateTime) },
              { label: "Issued By", value: bilty.issuedBy ?? "N/A" },
              { label: "Departure", value: formatDate(bilty.departureDateTime) },
              { label: "Arrival", value: formatDate(bilty.arrivalDateTime) },
            ]}
          />
        </div>
      </Card>
    </div>
  );
}

function getTransportDetailSection(bilty: Bilty) {
  if (bilty.containerDetail) {
    return [
      { label: "Container Type", value: bilty.containerDetail.containerType?.name ?? "N/A" },
      { label: "Container Number", value: bilty.containerDetail.containerNumber ?? "N/A" },
      { label: "ISO Code", value: bilty.containerDetail.isoCode ?? "N/A" },
      { label: "Seal Number", value: bilty.containerDetail.sealNumber ?? "N/A" },
      { label: "Tare Weight (kg)", value: formatNumber(bilty.containerDetail.tareWeight) },
      { label: "Max Gross Weight (kg)", value: formatNumber(bilty.containerDetail.maxGrossWeight) },
      { label: "Payload (kg)", value: formatNumber(bilty.containerDetail.payload) },
      { label: "Cubic Capacity", value: formatNumber(bilty.containerDetail.cubicCapacity) },
    ];
  }

  if (bilty.tankerDetail) {
    return [
      { label: "Tanker Type", value: bilty.tankerDetail.tankerType?.name ?? "N/A" },
      { label: "Tank Capacity Liters", value: formatNumber(bilty.tankerDetail.tankCapacityLiters) },
      { label: "Compartments Count", value: formatNumber(bilty.tankerDetail.compartmentsCount) },
      { label: "Material Type", value: bilty.tankerDetail.materialType ?? "N/A" },
      { label: "Seal Number", value: bilty.tankerDetail.sealNumber ?? "N/A" },
      { label: "Calibration Certificate Number", value: bilty.tankerDetail.calibrationCertificateNumber ?? "N/A" },
      { label: "Pressure Test Certificate Number", value: bilty.tankerDetail.pressureTestCertificateNumber ?? "N/A" },
      { label: "Hazardous Goods Permit Number", value: bilty.tankerDetail.hazardousGoodsPermitNumber ?? "N/A" },
      { label: "Calibration Expiry Date", value: formatDate(bilty.tankerDetail.calibrationExpiryDate) },
      { label: "Pressure Test Expiry Date", value: formatDate(bilty.tankerDetail.pressureTestExpiryDate) },
      { label: "Last Cleaning Date", value: formatDate(bilty.tankerDetail.lastCleaningDate) },
      { label: "Hazardous Goods Permit Expiry", value: formatDate(bilty.tankerDetail.hazardousGoodsPermitExpiry) },
      { label: "Compartment Details", value: formatJsonValue(bilty.tankerDetail.compartmentDetails) },
    ];
  }

  if (bilty.trailerDetail) {
    return [
      { label: "Trailer Type", value: bilty.trailerDetail.trailerType?.name ?? "N/A" },
      { label: "Trailer Registration Number", value: bilty.trailerDetail.trailerRegistrationNumber ?? "N/A" },
      { label: "Trailer Chassis Number", value: bilty.trailerDetail.trailerChassisNumber ?? "N/A" },
      { label: "Axle Configuration", value: bilty.trailerDetail.axleConfiguration ?? "N/A" },
      { label: "Axle Count", value: formatNumber(bilty.trailerDetail.axleCount) },
      { label: "Trailer Length", value: formatNumber(bilty.trailerDetail.trailerLength) },
      { label: "Tare Weight", value: formatNumber(bilty.trailerDetail.tareWeight) },
      { label: "Max Gross Weight", value: formatNumber(bilty.trailerDetail.maxGrossWeight) },
      { label: "Payload Capacity", value: formatNumber(bilty.trailerDetail.payloadCapacity) },
    ];
  }

  if (bilty.truckDetail) {
    return [
      { label: "Truck Body Type", value: bilty.truckDetail.truckBodyType?.name ?? "N/A" },
      { label: "Axle Configuration", value: bilty.truckDetail.axleConfiguration ?? "N/A" },
      { label: "Permit Number", value: bilty.truckDetail.permitNumber ?? "N/A" },
      { label: "Load Capacity (kg)", value: formatNumber(bilty.truckDetail.loadCapacity) },
      { label: "Body Length (ft)", value: formatNumber(bilty.truckDetail.bodyLength) },
      { label: "Body Width (ft)", value: formatNumber(bilty.truckDetail.bodyWidth) },
      { label: "Body Height (ft)", value: formatNumber(bilty.truckDetail.bodyHeight) },
      { label: "Is Covered", value: bilty.truckDetail.isCovered ? "Yes" : "No" },
      { label: "Permit Expiry Date", value: formatDate(bilty.truckDetail.permitExpiryDate) },
    ];
  }

  if (bilty.pickupVanDetail) {
    return [
      { label: "Pickup Van Type", value: bilty.pickupVanDetail.pickupVanType?.name ?? "N/A" },
      { label: "Load Capacity (kg)", value: formatNumber(bilty.pickupVanDetail.loadCapacity) },
      { label: "Cargo Length (ft)", value: formatNumber(bilty.pickupVanDetail.cargoLength) },
      { label: "Cargo Width (ft)", value: formatNumber(bilty.pickupVanDetail.cargoWidth) },
      { label: "Cargo Height (ft)", value: formatNumber(bilty.pickupVanDetail.cargoHeight) },
      { label: "Is Covered", value: bilty.pickupVanDetail.isCovered ? "Yes" : "No" },
    ];
  }

  return undefined;
}

function formatNumber(value?: number | string | null) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toString();
  }

  if (typeof value === "string" && value.trim()) {
    return value;
  }

  return "N/A";
}

function formatJsonValue(value: unknown) {
  if (!value) {
    return "N/A";
  }

  return (
    <pre className="whitespace-pre-wrap break-words text-sm font-medium text-slate-900">
      {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
    </pre>
  );
}

function DetailSection({
  title,
  items,
}: {
  title: string;
  items: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-slate-950">{title}</h2>
      <dl className="grid gap-5 sm:grid-cols-2">
        {items.map((item) => (
          <Detail key={item.label} label={item.label} value={item.value} />
        ))}
      </dl>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</dt>
      <dd className="mt-2 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function ParticularList({ value }: { value?: string | null }) {
  const items = (value ?? "")
    .split(/\r?\n/)
    .map((item) => item.replace(/^\s*-\s*/, "").trim())
    .filter(Boolean);

  if (!items.length) {
    return "N/A";
  }

  return (
    <ul className="space-y-1 pl-5 text-sm font-medium text-slate-900">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="list-disc">
          {item}
        </li>
      ))}
    </ul>
  );
}
