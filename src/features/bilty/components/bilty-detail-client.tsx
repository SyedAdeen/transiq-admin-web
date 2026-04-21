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
import {
  biltyStatusSchema,
  type BiltyStatusFormValues,
} from "@/features/bilty/schemas/bilty-schema";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate } from "@/lib/utils/format";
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

  if (!bilty) {
    return <ErrorState description="Bilty details are unavailable right now." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shipment movement"
        title={bilty.biltyNumber ? `Bilty ${bilty.biltyNumber}` : "Bilty details"}
        description="Review route details, assignment information, and shipment progress."
      />

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--color-primary)]">Current status</p>
              <div className="mt-3">
                <StatusBadge status={bilty.status} />
              </div>
            </div>
            <p className="text-sm text-slate-500">{formatDate(bilty.createdAt)}</p>
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <Detail label="Origin" value={bilty.origin} />
            <Detail label="Destination" value={bilty.destination} />
            <Detail label="Route" value={bilty.route} />
            <Detail label="Driver" value={bilty.driver?.name ?? "N/A"} />
            <Detail label="Vehicle" value={bilty.vehicle?.vehicleNumber ?? "N/A"} />
            <Detail label="Bilty number" value={bilty.biltyNumber ?? bilty.id} />
            {bilty.qrCode ? (
              <Detail
                label="QR code"
                value={
                  <Image
                    src={bilty.qrCode}
                    alt={`QR code for ${bilty.biltyNumber ?? "this bilty"}`}
                    width={128}
                    height={128}
                    className="h-32 w-32 rounded-xl border border-[var(--color-border)] bg-white p-2 object-contain"
                  />
                }
              />
            ) : null}
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Update status</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Keep movement visibility current for dispatch and delivery teams.
          </p>
          <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(handleStatusUpdate)}>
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
        </Card>
      </div>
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
