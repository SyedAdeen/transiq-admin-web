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
} from "@/features/dashboard/utils/overview";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate } from "@/lib/utils/format";

const quickLinks = [
  {
    title: "Drivers",
    description: "Manage driver records and assignment readiness.",
    href: APP_ROUTES.drivers,
  },
  {
    title: "Vehicles",
    description: "Review fleet availability and pairing coverage.",
    href: APP_ROUTES.vehicles,
  },
  {
    title: "Bilty",
    description: "Track shipment creation, movement, and delivery flow.",
    href: APP_ROUTES.bilty,
  },
];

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

      {summarySections.length ? (
        <section className="grid gap-4 xl:grid-cols-3">
          {summarySections.map((section) => (
            <Card key={section.title}>
              <h2 className="text-lg font-semibold text-slate-950">{section.title}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {section.metrics.map((metric) => (
                  <Metric key={metric.label} label={metric.label} value={metric.value} />
                ))}
              </div>
            </Card>
          ))}
        </section>
      ) : (
        <EmptyState
          title="No dashboard totals available"
          description="The dashboard endpoint responded without summary values to display yet."
        />
      )}

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Bilty status distribution</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                A quick breakdown of shipment statuses based on the values returned by the dashboard API.
              </p>
            </div>
          </div>

          {statusDistribution.length ? (
            <div className="mt-6 space-y-4">
              {statusDistribution.map((item) => (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <StatusBadge status={item.label} />
                      <span className="text-sm text-slate-600">{item.percentage}% of tracked statuses</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-950">{item.value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-300"
                      style={{ width: `${Math.max(item.percentage, item.value > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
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
          <h2 className="text-lg font-semibold text-slate-950">Quick access</h2>
          <div className="mt-5 space-y-4">
            {quickLinks.map((item) => (
              <div key={item.title} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                <p className="text-sm font-semibold text-[var(--color-primary)]">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                <Link href={item.href} className="mt-4 inline-flex text-sm font-semibold text-slate-950">
                  Open module
                </Link>
              </div>
            ))}
          </div>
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
              <Link href={APP_ROUTES.biltyDetails(row.id)} className="font-medium text-[var(--color-primary)]">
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

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

