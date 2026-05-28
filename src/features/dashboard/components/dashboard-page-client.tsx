"use client";

import Link from "next/link";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { Card } from "@/components/ui/card";
import { useDashboardOverviewQuery } from "@/features/dashboard/hooks";
import {
  extractActiveBilties,
  extractRecentBilties,
  extractStatusDistribution,
  extractSummarySections,
  type DashboardBiltyRow,
  type DashboardSection,
  type DashboardStatusItem,
} from "@/features/dashboard/utils/overview";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate } from "@/lib/utils/format";

export function DashboardPageClient() {
  const overviewQuery = useDashboardOverviewQuery();

  if (overviewQuery.isLoading) {
    return <LoadingState label="Loading dashboard analytics..." />;
  }

  if (overviewQuery.isError) {
    return <ErrorState description={getErrorMessage(overviewQuery.error)} onRetry={() => overviewQuery.refetch()} />;
  }

  const overview = overviewQuery.data ?? {};
  const summarySections = extractSummarySections(overview);
  const statusDistribution = extractStatusDistribution(overview);
  const recentBilties = extractRecentBilties(overview);
  const activeBilties = extractActiveBilties(overview);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operations overview"
        title="Admin dashboard"
        description="Live logistics analytics for fleet readiness, shipment status, and recent movement activity."
      />

      <section className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Bilty pipeline</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Status mix across created, in-transit, and delivered shipment records.
            </p>
          </div>

          {statusDistribution.length ? (
            <StatusDistributionChart items={statusDistribution} />
          ) : (
            <div className="mt-6">
              <EmptyState
                title="No status distribution available"
                description="The dashboard response does not currently include bilty status distribution data."
              />
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Resource readiness</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Assignment and utilization signals for drivers and vehicles.
          </p>
          <ResourceReadinessChart sections={summarySections} />
        </Card>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Recent bilties</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Newly created or recently returned shipment records from the dashboard endpoint.
          </p>
        </div>
        <BiltyTable
          rows={recentBilties}
          emptyTitle="No recent bilties available"
          emptyDescription="The dashboard response does not currently include a recent bilty list."
        />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Active / in-transit bilties</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Shipments that appear active or currently in movement based on the API response.
          </p>
        </div>
        <BiltyTable
          rows={activeBilties}
          emptyTitle="No active bilties available"
          emptyDescription="The dashboard response does not currently include active or in-transit bilty records."
        />
      </section>
    </div>
  );
}

function StatusDistributionChart({ items }: { items: DashboardStatusItem[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="mt-6 space-y-5">
      <div className="flex h-4 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
        {items.map((item) => (
          <div
            key={item.label}
            className={getStatusBarClassName(item.label)}
            style={{ width: `${total > 0 ? (item.value / total) * 100 : 0}%` }}
            title={`${item.label}: ${item.value}`}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
            <div className="flex items-center justify-between gap-3">
              <StatusBadge status={item.label} />
              <span className="text-sm font-semibold text-slate-950">{item.value}</span>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-500">{item.percentage}% of tracked bilties</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResourceReadinessChart({ sections }: { sections: DashboardSection[] }) {
  const driverTotal = getMetricValue(sections, "Driver totals", "Total drivers");
  const driverAssigned = getMetricValue(sections, "Driver totals", "Assigned drivers");
  const driverActive = getMetricValue(sections, "Driver totals", "Active drivers");
  const vehicleTotal = getMetricValue(sections, "Vehicle totals", "Total vehicles");
  const vehicleAssigned = getMetricValue(sections, "Vehicle totals", "Assigned vehicles");
  const vehiclesInUse = getMetricValue(sections, "Vehicle totals", "In-use vehicles");
  const rows = [
    {
      label: "Drivers assigned",
      value: driverAssigned,
      total: driverTotal,
      className: "bg-[var(--color-primary)]",
    },
    {
      label: "Active drivers",
      value: driverActive,
      total: driverTotal,
      className: "bg-emerald-500",
    },
    {
      label: "Vehicles assigned",
      value: vehicleAssigned,
      total: vehicleTotal,
      className: "bg-sky-500",
    },
    {
      label: "Vehicles in use",
      value: vehiclesInUse,
      total: vehicleTotal,
      className: "bg-amber-500",
    },
  ].filter((row) => row.total > 0);

  if (!rows.length) {
    return (
      <div className="mt-6">
        <EmptyState
          title="No readiness data available"
          description="The dashboard response does not include driver or vehicle totals yet."
        />
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {rows.map((row) => {
        const percentage = Math.round((row.value / row.total) * 100);

        return (
          <div key={row.label} className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-slate-700">{row.label}</span>
              <span className="font-semibold text-slate-950">
                {row.value}/{row.total}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
              <div className={`h-full rounded-full ${row.className}`} style={{ width: `${percentage}%` }} />
            </div>
            <p className="text-xs font-medium text-slate-500">{percentage}%</p>
          </div>
        );
      })}
    </div>
  );
}

function BiltyTable({
  rows,
  emptyTitle,
  emptyDescription,
}: {
  rows: DashboardBiltyRow[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <DataTable
      data={rows}
      rowKey={(row) => row.key}
      empty={<EmptyState title={emptyTitle} description={emptyDescription} />}
      columns={[
        {
          key: "biltyNumber",
          header: "Bilty number",
          render: (row) =>
            row.id ? (
              <Link href={`${APP_ROUTES.bilty}/${row.id}`} className="font-medium text-[var(--color-primary)]">
                {row.biltyNumber}
              </Link>
            ) : (
              row.biltyNumber
            ),
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (row.status ? <StatusBadge status={row.status} /> : "N/A"),
        },
        { key: "origin", header: "Origin", render: (row) => row.origin },
        { key: "destination", header: "Destination", render: (row) => row.destination },
        { key: "driver", header: "Driver", render: (row) => row.driver },
        { key: "vehicle", header: "Vehicle", render: (row) => row.vehicle },
        { key: "createdAt", header: "Created at", render: (row) => formatDate(row.createdAt) },
      ]}
    />
  );
}

function getMetricValue(sections: DashboardSection[], sectionTitle: string, metricLabel: string) {
  return sections.find((section) => section.title === sectionTitle)?.metrics.find((metric) => metric.label === metricLabel)?.value ?? 0;
}

function getStatusBarClassName(status: string) {
  const normalized = status.toLowerCase().replace(/[^a-z0-9]/g, "");

  if (normalized.includes("cancel")) {
    return "bg-rose-500";
  }

  if (normalized.includes("transit")) {
    return "bg-sky-500";
  }

  if (normalized.includes("deliver")) {
    return "bg-emerald-500";
  }

  if (normalized.includes("created")) {
    return "bg-amber-500";
  }

  return "bg-slate-400";
}

