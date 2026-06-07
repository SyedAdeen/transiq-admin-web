"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusBadge } from "@/components/feedback/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useMyPendingReviewsQuery } from "@/features/workflow/hooks";
import type { ReviewEntityType, ReviewStage } from "@/features/workflow/types";
import { formatActorName, getEntityHref, getEntitySummarySubtitle, getEntitySummaryTitle } from "@/features/workflow/utils";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate, formatStatusLabel } from "@/lib/utils/format";

const entityTypeOptions: Array<ReviewEntityType | ""> = ["", "DRIVER", "VEHICLE", "TERMS_AND_CONDITIONS", "BILTY"];
const stageOptions: Array<ReviewStage | ""> = ["", "REVIEW", "VERIFY", "APPROVE"];
const statusOptions = ["", "PENDING", "APPROVED", "REJECTED"];

export function MyReviewsPageClient() {
  const [entityType, setEntityType] = useState<ReviewEntityType | "">("");
  const [stage, setStage] = useState<ReviewStage | "">("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const reviewsQuery = useMyPendingReviewsQuery({ entityType, stage, status, page, limit });
  const items = reviewsQuery.data?.items ?? [];
  const pagination = reviewsQuery.data?.pagination;

  if (reviewsQuery.isLoading) {
    return <LoadingState label="Loading reviews..." />;
  }

  if (reviewsQuery.isError) {
    return <ErrorState description={getErrorMessage(reviewsQuery.error)} onRetry={() => reviewsQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workflow"
        title="My Reviews"
        description="Review records assigned to you across drivers, vehicles, terms, and bilty workflows."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Select value={entityType} onChange={(event) => { setEntityType(event.target.value as ReviewEntityType | ""); setPage(1); }}>
          {entityTypeOptions.map((option) => (
            <option key={option || "ALL"} value={option}>
              {option ? formatStatusLabel(option) : "All entities"}
            </option>
          ))}
        </Select>
        <Select value={stage} onChange={(event) => { setStage(event.target.value as ReviewStage | ""); setPage(1); }}>
          {stageOptions.map((option) => (
            <option key={option || "ALL"} value={option}>
              {option ? formatStatusLabel(option) : "All stages"}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          {statusOptions.map((option) => (
            <option key={option || "ALL"} value={option}>
              {option ? formatStatusLabel(option) : "All statuses"}
            </option>
          ))}
        </Select>
      </div>

      <DataTable
        data={items}
        rowKey={(item) => item.id}
        empty={<EmptyState title="No reviews found" description="There are no assigned reviews matching these filters." />}
        columns={[
          { key: "entityType", header: "Entity", render: (item) => formatStatusLabel(item.entityType) },
          {
            key: "summary",
            header: "Summary",
            render: (item) => (
              <div>
                <p className="font-semibold text-slate-900">{getEntitySummaryTitle(item.entitySummary)}</p>
                {getEntitySummarySubtitle(item.entitySummary) ? (
                  <p className="mt-1 text-xs text-slate-500">{getEntitySummarySubtitle(item.entitySummary)}</p>
                ) : null}
              </div>
            ),
          },
          { key: "stage", header: "Stage", render: (item) => formatStatusLabel(item.stage) },
          { key: "status", header: "Status", render: (item) => <StatusBadge status={item.status} /> },
          { key: "requestedBy", header: "Requested by", render: (item) => formatActorName(item.requestedBy) },
          { key: "createdAt", header: "Requested", render: (item) => formatDate(item.createdAt) },
          {
            key: "actions",
            header: "Actions",
            render: (item) => (
              <Link href={getEntityHref(item.entityType, item.entityId)} className="font-medium text-[var(--color-primary)]">
                Open
              </Link>
            ),
          },
        ]}
      />

      {pagination ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Page {pagination.page ?? page}{pagination.totalPages ? ` of ${pagination.totalPages}` : ""}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" disabled={page <= 1 || reviewsQuery.isFetching} onClick={() => setPage((value) => Math.max(value - 1, 1))}>
              Previous
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={reviewsQuery.isFetching || (pagination.totalPages ? page >= pagination.totalPages : pagination.hasNextPage === false)}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
