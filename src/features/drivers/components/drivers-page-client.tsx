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
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useDeleteDriverMutation, useDriversQuery } from "@/features/drivers/hooks";
import type { Driver } from "@/features/drivers/types";
import { formatActorName, getWorkflowAssignee } from "@/features/workflow/utils";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useToast } from "@/components/feedback/toast-provider";
import { useToastError } from "@/hooks/use-toast-error";
import { APP_ROUTES } from "@/lib/constants/routes";
import { buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic, formatPakPhoneNumber } from "@/lib/utils/format";

function getWorkflowStatus(driver: Driver) {
  return driver.workflowStatus ?? driver.approvalStatus ?? driver.status;
}

export function DriversPageClient() {
  const [search, setSearch] = useState("");
  const userRole = useAuthStore((state) => state.user?.role);
  const driversQuery = useDriversQuery();
  const deleteMutation = useDeleteDriverMutation();
  const { confirm } = useConfirmDialog();
  const { pushToast } = useToast();
  const showError = useToastError();

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();

    if (!needle) {
      return driversQuery.data ?? [];
    }

    return (driversQuery.data ?? []).filter((driver) =>
      [
        driver.name,
        driver.cnic,
        driver.phoneNumber,
        driver.licenseNumber,
        driver.employeeCode,
        driver.status,
        driver.workflowStatus,
        driver.approvalStatus,
        formatActorName(getWorkflowAssignee(driver)),
        ...(driver.approvedVehicleTypes ?? []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [driversQuery.data, search]);

  async function handleDelete(driver: Driver) {
    const accepted = await confirm({
      title: `Delete ${driver.name}?`,
      description: "This will permanently remove the driver record.",
      confirmLabel: "Delete",
      tone: "danger",
    });

    if (!accepted) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(driver.id);
      pushToast({ title: "Driver deleted", tone: "success" });
    } catch (error) {
      showError(error, "Unable to delete driver");
    }
  }

  if (driversQuery.isLoading) {
    return <LoadingState label="Loading drivers..." />;
  }

  if (driversQuery.isError) {
    return <ErrorState description={getErrorMessage(driversQuery.error)} onRetry={() => driversQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Driver registry"
        title="Drivers"
        description="Maintain verified driver records for dispatch, vehicle assignment, and shipment operations."
        actions={
          <Link href={APP_ROUTES.newDriver} className={`${buttonVariants()} !text-white hover:!text-white visited:!text-white`}
          >
            Add driver
          </Link>
        }
      />
      <SearchInput value={search} onChange={setSearch} placeholder="Search drivers" />
      <DataTable
        data={filtered}
        rowKey={(driver) => driver.id}
        empty={
          <EmptyState
            title="No driver records found"
            description={search ? "Try a different search term." : "Create the first driver record to get started."}
            action={
              <Link href={APP_ROUTES.newDriver} className="text-sm font-semibold text-[var(--color-primary)]">
                Create driver
              </Link>
            }
          />
        }
        columns={[
          { key: "employeeCode", header: "Emp code", render: (driver) => driver.employeeCode || "N/A" },
          { key: "name", header: "Name", render: (driver) => <strong>{driver.name}</strong> },
          { key: "cnic", header: "CNIC", render: (driver) => formatCnic(driver.cnic) },
          { key: "phone", header: "Phone number", render: (driver) => formatPakPhoneNumber(driver.phoneNumber) },
          { key: "license", header: "License number", render: (driver) => driver.licenseNumber },
          {
            key: "approvedVehicleTypes",
            header: "Vehicle",
            render: (driver) => driver.approvedVehicleTypes?.length ? driver.approvedVehicleTypes.join(", ") : "N/A",
          },
          {
            key: "status",
            header: "Workflow",
            render: (driver) => (
              <span title={driver.remarks || undefined}>
                <StatusBadge status={getWorkflowStatus(driver)} />
              </span>
            ),
          },
          {
            key: "assignee",
            header: "Assignee",
            render: (driver) => formatActorName(getWorkflowAssignee(driver)),
          },
          {
            key: "actions",
            header: "Actions",
            render: (driver) => (
              <div className="flex gap-3">
                <Link href={APP_ROUTES.driverDetails(driver.id)} className="font-medium text-slate-600">
                  Details
                </Link>
                <Link href={`/drivers/${driver.id}`} className="font-medium text-[var(--color-primary)]">
                  Edit
                </Link>
                {userRole === "superadmin" ? (
                  <button
                    type="button"
                    className="font-medium text-rose-600"
                    onClick={() => handleDelete(driver)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
