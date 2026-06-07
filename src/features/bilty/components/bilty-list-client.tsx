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
import { formatActorName } from "@/features/workflow/utils";
import { APP_ROUTES } from "@/lib/constants/routes";
import { buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate, formatPakPhoneNumber } from "@/lib/utils/format";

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
          bilty.driver?.phoneNumber ?? "",
          bilty.vehicle?.vehicleNumber ?? "",
          bilty.senderName ?? "",
          bilty.receiverName ?? "",
          bilty.senderAddress ?? "",
          bilty.receiverAddress ?? "",
          bilty.origin,
          bilty.destination,
          bilty.status,
          bilty.workflowStatus ?? "",
          bilty.approvalStatus ?? "",
          formatActorName(bilty.verifier),
          formatActorName(bilty.approver),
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
          { key: "number", header: "Bilty No", render: (bilty) => bilty.biltyNumber ?? bilty.id.slice(0, 8) },
          { key: "date", header: "Date", render: (bilty) => formatDate(bilty.date ?? bilty.createdAt) },
          { key: "senderName", header: "Sender name", render: (bilty) => bilty.senderName ?? "N/A" },
          { key: "receiverName", header: "Receiver name", render: (bilty) => bilty.receiverName ?? "N/A" },
          { key: "fromTo", header: "From - To", render: (bilty) => <RouteText from={bilty.senderAddress ?? bilty.senderName} to={bilty.receiverAddress ?? bilty.receiverName} /> },
          { key: "dispatch", header: "Dispatch from - Destination", render: (bilty) => <RouteText from={bilty.origin} to={bilty.destination} /> },
          { key: "driver", header: "Driver name", render: (bilty) => bilty.driver?.name ?? "N/A" },
          { key: "driverMobile", header: "Driver Mobile", render: (bilty) => formatPakPhoneNumber(bilty.driver?.phoneNumber) || "N/A" },
          { key: "status", header: "Workflow", render: (bilty) => <StatusBadge status={bilty.workflowStatus ?? bilty.approvalStatus ?? bilty.status} /> },
          { key: "verifier", header: "Verifier", render: (bilty) => formatActorName(bilty.verifier) },
          { key: "approver", header: "Approver", render: (bilty) => formatActorName(bilty.approver) },
          {
            key: "actions",
            header: "Actions",
            render: (bilty) => (
              <Link href={`/bilty/${bilty.id}`} className="font-medium text-[var(--color-primary)]">
                View details
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}

function RouteText({ from, to }: { from?: string | null; to?: string | null }) {
  const fromValue = from?.trim() || "N/A";
  const toValue = to?.trim() || "N/A";

  return (
    <span className="whitespace-nowrap">
      {fromValue} - {toValue}
    </span>
  );
}
