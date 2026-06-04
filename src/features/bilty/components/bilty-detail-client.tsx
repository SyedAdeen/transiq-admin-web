"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/feedback/toast-provider";
import { getBiltyPdf } from "@/features/bilty/api";
import { useBiltyQuery, useUpdateBiltyStatusMutation } from "@/features/bilty/hooks";
import type { Bilty, BiltyGoods } from "@/features/bilty/types";
import { getVehicleTypeName } from "@/features/vehicles/utils/vehicle-types";
import { RoutePreview } from "@/features/bilty/components/route-preview";
import { useTermsAndConditionsQuery } from "@/features/terms-and-conditions/hooks";
import { normalizeTermsClauses } from "@/features/terms-and-conditions/utils/terms-and-conditions";
import {
  biltyStatusSchema,
  type BiltyStatusFormValues,
} from "@/features/bilty/schemas/bilty-schema";
import {
  formatBiltyCurrencyAmount,
  formatBiltyDateOnly,
} from "@/features/bilty/utils/bilty-form";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic, formatDate, formatPakPhoneNumber } from "@/lib/utils/format";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { useToastError } from "@/hooks/use-toast-error";

const statusOptions = ["CREATED", "IN_TRANSIT", "DELIVERED", "CANCELLED"];

export function BiltyDetailClient({ biltyId }: { biltyId: string }) {
  const biltyQuery = useBiltyQuery(biltyId);
  const termsQuery = useTermsAndConditionsQuery();
  const statusMutation = useUpdateBiltyStatusMutation(biltyId);
  const { pushToast } = useToast();
  const showError = useToastError();
  const [pdfLoading, setPdfLoading] = useState(false);
  const form = useForm<BiltyStatusFormValues>({
    resolver: zodResolver(biltyStatusSchema),
    values: {
      status: biltyQuery.data?.status ?? "pending",
    },
  });
  useClearFieldErrorsOnChange(form);
  const watchedStatus = useWatch({ control: form.control, name: "status" });

  async function handleStatusUpdate(values: BiltyStatusFormValues) {
    if (values.status === biltyQuery.data?.status) {
      return;
    }

    try {
      await statusMutation.mutateAsync(values);
      pushToast({ title: "Status updated", tone: "success" });
    } catch (error) {
      showError(error, "Unable to update status");
    }
  }

  async function handlePrintPdf(biltyNumber?: string | null) {
    setPdfLoading(true);

    try {
      const { blob, filename } = await getBiltyPdf(biltyId);
      const pdfUrl = window.URL.createObjectURL(blob);
      const fallbackFilename = `bilty-${biltyNumber || biltyId}.pdf`;
      const opened = window.open(pdfUrl, "_blank");

      if (!opened) {
        const anchor = document.createElement("a");
        anchor.href = pdfUrl;
        anchor.download = filename || fallbackFilename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }

      window.setTimeout(() => window.URL.revokeObjectURL(pdfUrl), 10000);
    } catch (error) {
      showError(error, "Unable to generate PDF");
    } finally {
      setPdfLoading(false);
    }
  }

  if (biltyQuery.isLoading) {
    return <LoadingState label="Loading bilty details..." />;
  }

  if (biltyQuery.isError) {
    return <ErrorState description={getErrorMessage(biltyQuery.error)} onRetry={() => biltyQuery.refetch()} />;
  }

  const bilty = biltyQuery.data;

  if (!bilty) {
    return <ErrorState description="Bilty details are unavailable right now." />;
  }

  const transportDetailItems = getTransportDetailSection(bilty);
  const routeStops = (bilty.routes ?? []).filter((route) => route.destination && route.destination !== bilty.origin && route.destination !== bilty.destination);
  const departureTime = bilty.departureDateTime;
  const arrivalTime = bilty.arrivalDateTime;
  const statusChanged = watchedStatus !== bilty.status;

  return (
    <div className="space-y-6">
      <PageHeader
        title={bilty.biltyNumber ? `Bilty ${bilty.biltyNumber}` : "Bilty details"}
        description="Review route details, assignment information, and shipment progress."
        actions={
          bilty.qrCode ? (
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-2xl border border-[var(--color-border)] bg-white p-3">
                <Image
                  src={bilty.qrCode}
                  alt={`QR code for ${bilty.biltyNumber ?? "this bilty"}`}
                  width={128}
                  height={128}
                  className="h-28 w-28 rounded-xl border border-[var(--color-border)] bg-white p-2 object-contain"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                className="h-9 px-3 py-0"
                onClick={() => handlePrintPdf(bilty.biltyNumber)}
                loading={pdfLoading}
              >
                {pdfLoading ? "Generating PDF..." : "Print PDF"}
              </Button>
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
              <Button type="submit" loading={statusMutation.isPending} disabled={!statusChanged}>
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
              {
                label: "Status",
                value: <StatusBadge status={bilty.status} />,
              },
              { label: "Issue Date & Time", value: formatDate(bilty.issueDateTime) },
              { label: "Bilty Number", value: bilty.biltyNumber ?? bilty.id },
              { label: "Date", value: formatBiltyDateOnly(bilty.date ?? bilty.createdAt) },
            ]}
          />
          <DetailSection
            title="Transport Info"
            items={[
              { label: "Vehicle Number", value: bilty.vehicle?.vehicleNumber ?? "N/A" },
              { label: "Vehicle Type", value: bilty.vehicle ? getVehicleTypeName(bilty.vehicle) : "N/A" },
              { label: "Vehicle Make", value: bilty.vehicle?.make ?? "N/A" },
              { label: "Vehicle Chassis Number", value: bilty.vehicle?.chassisNumber ?? "N/A" },
              { label: "Driver", value: bilty.driver?.name ?? "N/A" },
              { label: "Driver CNIC", value: formatCnic(bilty.driver?.cnic) || "N/A" },
              { label: "Driver License", value: bilty.driver?.licenseNumber ?? "N/A" },
              { label: "Driver Mobile", value: formatPakPhoneNumber(bilty.driver?.phoneNumber) || "N/A" },
            ]}
          />
          {transportDetailItems ? <DetailSection title="Transport Details" items={transportDetailItems} /> : null}
          <DetailSection
            title="Route"
            items={[
              { label: "Origin", value: bilty.origin },
              { label: "Destination", value: bilty.destination },
              { label: "Origin Departure Date & Time", value: formatDate(departureTime) },
              { label: "Destination Arrival Date & Time", value: formatDate(arrivalTime) },
            ]}
          />
          <RoutePreview
            origin={bilty.origin}
            destination={bilty.destination}
            originDepartureTime={departureTime}
            destinationArrivalTime={arrivalTime}
            stops={routeStops}
          />
          <DetailSection
            title="Sender / Receiver"
            items={[
              { label: "Sender Name", value: bilty.senderName ?? "N/A" },
              { label: "Sender Address", value: bilty.senderAddress ?? "N/A" },
              { label: "Sender Contact Person", value: bilty.senderContactPerson ?? "N/A" },
              { label: "Sender Phone", value: formatPakPhoneNumber(bilty.senderPhoneNumber) || "N/A" },
              { label: "Receiver Name", value: bilty.receiverName ?? "N/A" },
              { label: "Receiver Address", value: bilty.receiverAddress ?? "N/A" },
              { label: "Receiver Contact Person", value: bilty.receiverContactPerson ?? "N/A" },
              { label: "Receiver Phone", value: formatPakPhoneNumber(bilty.receiverPhoneNumber) || "N/A" },
            ]}
          />
          <GoodsTable goods={bilty.goods} bilty={bilty} />
          <DetailSection
            title="Approvals"
            items={[
              { label: "Issued By", value: bilty.issuedBy ?? "N/A" },
              { label: "Prepared By", value: bilty.preparedBy ?? "N/A" },
              { label: "Verified By", value: bilty.verifiedBy ?? "N/A" },
              { label: "Approved By", value: bilty.approvedBy ?? "N/A" },
            ]}
          />
          <TermsDisplay
            loading={termsQuery.isLoading}
            terms={(termsQuery.data ?? []).filter((terms) => terms.isActive)}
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
      { label: "Container Type", value: bilty.trailerDetail.containerType?.name ?? bilty.trailerDetail.trailerType?.name ?? "N/A" },
      { label: "Container Number", value: bilty.trailerDetail.containerNumber ?? "N/A" },
      { label: "ISO Code", value: bilty.trailerDetail.isoCode ?? "N/A" },
      { label: "Seal Number", value: bilty.trailerDetail.sealNumber ?? "N/A" },
      { label: "Tare Weight (kg)", value: formatNumber(bilty.trailerDetail.tareWeight) },
      { label: "Max Gross Weight (kg)", value: formatNumber(bilty.trailerDetail.maxGrossWeight) },
      { label: "Payload (kg)", value: formatNumber(bilty.trailerDetail.payload) },
      { label: "Cubic Capacity", value: formatNumber(bilty.trailerDetail.cubicCapacity) },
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

function getLegacyGoods(bilty: Bilty): BiltyGoods[] {
  if (bilty.goods?.length) {
    return bilty.goods;
  }

  if (!bilty.particular && !bilty.totalFare && !bilty.quantity) {
    return [];
  }

  return [
    {
      srNo: Number(bilty.serialNumber || 1),
      particular: bilty.particular ?? "N/A",
      factor: bilty.factor ?? "N/A",
      unit: "box",
      totalUnit: bilty.quantity ?? 0,
      weight: null,
      totalQtyDestination: bilty.destination ?? "N/A",
      totalFare: bilty.totalFare ?? 0,
      advanceReceived: bilty.advanceReceived ?? 0,
      balanceRemaining: bilty.balanceReceivable ?? 0,
      currency: bilty.currency ?? "PKR",
    },
  ];
}

function GoodsTable({ goods, bilty }: { goods?: BiltyGoods[]; bilty: Bilty }) {
  const rows = goods?.length ? goods : getLegacyGoods(bilty);
  const totals = rows.reduce(
    (total, row) => ({
      totalFare: total.totalFare + Number(row.totalFare || 0),
      advanceReceived: total.advanceReceived + Number(row.advanceReceived || 0),
      balanceRemaining: total.balanceRemaining + Number(row.balanceRemaining || 0),
    }),
    { totalFare: 0, advanceReceived: 0, balanceRemaining: 0 },
  );
  const currency = rows[0]?.currency ?? bilty.currency ?? "PKR";

  if (!rows.length) {
    return <DetailSection title="Goods Details" items={[{ label: "Goods", value: "N/A" }]} />;
  }

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-slate-950">Goods Details</h2>
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white">
        <table className="min-w-[1160px] w-full border-collapse text-sm">
          <thead className="bg-[var(--color-surface-muted)] text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            <tr>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Sr.</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Particular</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Total Unit</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Unit</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Weight</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Factor</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Destination</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Total Fare</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Advance</th>
              <th className="border-b border-[var(--color-border)] px-3 py-3 text-left">Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id ?? `${row.srNo}-${index}`}>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{row.srNo}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 font-medium text-slate-900">{row.particular}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{formatNumber(row.totalUnit)}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{row.unit}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{formatNumber(row.weight)}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{row.factor}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{row.totalQtyDestination || "N/A"}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{formatBiltyCurrencyAmount(row.totalFare, row.currency)}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{formatBiltyCurrencyAmount(row.advanceReceived, row.currency)}</td>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-slate-700">{formatBiltyCurrencyAmount(row.balanceRemaining, row.currency)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-[var(--color-surface-muted)] font-semibold text-slate-900">
            <tr>
              <td className="px-3 py-3" colSpan={7}>Totals</td>
              <td className="px-3 py-3">{formatBiltyCurrencyAmount(totals.totalFare, currency)}</td>
              <td className="px-3 py-3">{formatBiltyCurrencyAmount(totals.advanceReceived, currency)}</td>
              <td className="px-3 py-3">{formatBiltyCurrencyAmount(totals.balanceRemaining, currency)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function TermsDisplay({
  loading,
  terms,
}: {
  loading: boolean;
  terms: Array<{ id: string; title: string; clauses: string[] | string | null }>;
}) {
  if (loading) {
    return <DetailSection title="Terms & Conditions" items={[{ label: "Terms", value: "Loading..." }]} />;
  }

  if (!terms.length) {
    return <DetailSection title="Terms & Conditions" items={[{ label: "Terms", value: "No active terms configured." }]} />;
  }

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-slate-950">Terms & Conditions</h2>
      <div className="grid gap-4">
        {terms.map((item) => {
          const clauses = normalizeTermsClauses(item.clauses);

          return (
            <div key={item.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="text-sm font-semibold text-slate-950">{item.title}</p>
              {clauses.length ? (
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
                  {clauses.map((clause) => (
                    <li key={clause}>{clause}</li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-sm text-slate-600">No clauses added.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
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
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

