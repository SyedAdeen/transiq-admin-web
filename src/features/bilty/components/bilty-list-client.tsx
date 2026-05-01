"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { useBiltiesQuery } from "@/features/bilty/hooks";
import { APP_ROUTES } from "@/lib/constants/routes";
import { buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate } from "@/lib/utils/format";

export function BiltyListClient() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const biltiesQuery = useBiltiesQuery();
  const statusOptions = useMemo(() => {
    const uniqueStatuses = Array.from(new Set((biltiesQuery.data ?? []).map((bilty) => bilty.status).filter(Boolean)));
    return ["ALL", ...uniqueStatuses];
  }, [biltiesQuery.data]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (biltiesQuery.data ?? []).filter((bilty) => {
      const matchesStatus = status === "ALL" || bilty.status === status;
      const matchesSearch =
        !needle ||
        [
          bilty.biltyNumber ?? "",
          bilty.driver?.name ?? "",
          bilty.vehicle?.vehicleNumber ?? "",
          bilty.origin,
          bilty.destination,
          bilty.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);

      return matchesStatus && matchesSearch;
    });
  }, [biltiesQuery.data, search, status]);

  if (biltiesQuery.isLoading) {
    return <LoadingState label="Loading bilty records..." />;
  }

  if (biltiesQuery.isError) {
    return <ErrorState description={getErrorMessage(biltiesQuery.error)} onRetry={() => biltiesQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shipment movement"
        title="Bilty"
        description="Monitor bilty records, route details, and shipment progression."
        actions={
          <Link
            href={APP_ROUTES.newBilty}
            className={`${buttonVariants()} !text-white hover:!text-white visited:!text-white`}
          >
            Create bilty
          </Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
        <SearchInput value={search} onChange={setSearch} placeholder="Search bilty records" />
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option === "ALL" ? "All statuses" : option}
            </option>
          ))}
        </Select>
      </div>
      <DataTable
        data={filtered}
        rowKey={(bilty) => bilty.id}
        empty={
          <EmptyState
            title="No bilty records found"
            description={
              search || status !== "ALL"
                ? "Try a different keyword or status filter."
                : "Create the first bilty to begin route tracking."
            }
          />
        }
        columns={[
          { key: "number", header: "Bilty number", render: (bilty) => bilty.biltyNumber ?? bilty.id.slice(0, 8) },
          { key: "driver", header: "Driver", render: (bilty) => bilty.driver?.name ?? "N/A" },
          { key: "vehicle", header: "Vehicle", render: (bilty) => bilty.vehicle?.vehicleNumber ?? "N/A" },
          { key: "origin", header: "Origin", render: (bilty) => bilty.origin },
          { key: "destination", header: "Destination", render: (bilty) => bilty.destination },
          { key: "status", header: "Status", render: (bilty) => <StatusBadge status={bilty.status} /> },
          { key: "createdAt", header: "Created at", render: (bilty) => formatDate(bilty.createdAt) },
          {
            key: "actions",
            header: "Actions",
            render: (bilty) => (
              <Link href={APP_ROUTES.biltyDetails(bilty.id)} className="font-medium text-[var(--color-primary)]">
                View details
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
