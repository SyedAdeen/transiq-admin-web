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
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useToast } from "@/components/feedback/toast-provider";
import { useToastError } from "@/hooks/use-toast-error";
import { APP_ROUTES } from "@/lib/constants/routes";
import { buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatActorName, getWorkflowAssignee } from "@/features/workflow/utils";

import { AssignDriverDialog } from "@/features/vehicles/components/assign-driver-dialog";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useDeleteVehicleMutation, useVehiclesQuery } from "@/features/vehicles/hooks";
import type { Vehicle, VehicleBiltySummary } from "@/features/vehicles/types";
import { getVehicleTypeName } from "@/features/vehicles/utils/vehicle-types";

const activeBiltyStatuses = new Set(["CREATED", "IN_TRANSIT"]);

function getBiltyTimestamp(bilty: VehicleBiltySummary) {
  const value = bilty.updatedAt ?? bilty.createdAt;

  if (!value) {
    return 0;
  }

  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getLatestActiveBilty(vehicle: Vehicle) {
  return [...(vehicle.bilties ?? [])]
    .filter((bilty) => bilty.status && activeBiltyStatuses.has(bilty.status))
    .sort((first, second) => getBiltyTimestamp(second) - getBiltyTimestamp(first))[0];
}

function getWorkflowStatus(vehicle: Vehicle) {
  return vehicle.workflowStatus ?? vehicle.approvalStatus ?? vehicle.ready;
}

export function VehiclesPageClient() {
  const [search, setSearch] = useState("");
  const userRole = useAuthStore((state) => state.user?.role);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const vehiclesQuery = useVehiclesQuery();
  const deleteMutation = useDeleteVehicleMutation();
  const { confirm } = useConfirmDialog();
  const { pushToast } = useToast();
  const showError = useToastError();

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) {
      return vehiclesQuery.data ?? [];
    }

    return (vehiclesQuery.data ?? []).filter((vehicle) =>
      [
        vehicle.vehicleNumber,
        getVehicleTypeName(vehicle),
        vehicle.make ?? "",
        vehicle.makerName ?? "",
        vehicle.horsePowerCc ?? "",
        vehicle.fuelType ?? "",
        vehicle.ready ?? "",
        vehicle.workflowStatus ?? "",
        vehicle.approvalStatus ?? "",
        formatActorName(getWorkflowAssignee(vehicle)),
        getLatestActiveBilty(vehicle)?.biltyNumber ?? "",
        vehicle.driver?.name ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [search, vehiclesQuery.data]);

  async function handleDelete(vehicle: Vehicle) {
    const accepted = await confirm({
      title: `Delete ${vehicle.vehicleNumber}?`,
      description: "This vehicle will be removed from the fleet registry.",
      confirmLabel: "Delete",
      tone: "danger",
    });

    if (!accepted) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(vehicle.id);
      pushToast({ title: "Vehicle deleted", tone: "success" });
    } catch (error) {
      showError(error, "Unable to delete vehicle");
    }
  }

  if (vehiclesQuery.isLoading) {
    return <LoadingState label="Loading vehicles..." />;
  }

  if (vehiclesQuery.isError) {
    return <ErrorState description={getErrorMessage(vehiclesQuery.error)} onRetry={() => vehiclesQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet registry"
        title="Vehicles"
        description="Keep the fleet list clean, searchable, and easy to assign."
        actions={
          <Link href={APP_ROUTES.newVehicle} className={`${buttonVariants()} !text-white hover:!text-white visited:!text-white`}
          >
            Add vehicle
          </Link>
        }
      />
      <SearchInput value={search} onChange={setSearch} placeholder="Search vehicles" />
      <DataTable
        data={filtered}
        rowKey={(vehicle) => vehicle.id}
        empty={
          <EmptyState
            title="No vehicles found"
            description={search ? "Try adjusting your search." : "Add your first vehicle to start assigning trips."}
          />
        }
        columns={[
          { key: "number", header: "Veh. number", render: (vehicle) => <strong>{vehicle.vehicleNumber}</strong> },
          {
            key: "type",
            header: "Type",
            render: (vehicle) => (
              <div className="space-y-1">
                <span>{getVehicleTypeName(vehicle)}</span>
                {vehicle.vehicleType ? (
                  <span className="block text-xs font-semibold text-slate-500">
                    {vehicle.vehicleType.isDefault ? "Default" : "Custom"}
                  </span>
                ) : null}
              </div>
            ),
          },
          { key: "make", header: "Maker", render: (vehicle) => vehicle.make ?? "N/A" },
          {
            key: "makerName",
            header: "Maker name",
            render: (vehicle) => vehicle.makerName ?? "N/A",
          },
          { key: "cc", header: "CC", render: (vehicle) => vehicle.horsePowerCc ?? "N/A" },
          { key: "fuelType", header: "Fuel type", render: (vehicle) => vehicle.fuelType ?? "N/A" },
          {
            key: "assignedBilty",
            header: "Bilty number",
            render: (vehicle) => getLatestActiveBilty(vehicle)?.biltyNumber ?? "N/A",
          },
          {
            key: "available",
            header: "Available",
            render: (vehicle) => getLatestActiveBilty(vehicle) ? "Not available" : "Available",
          },
          {
            key: "status",
            header: "Workflow",
            render: (vehicle) => (
              <span title={vehicle.ready === "no" ? vehicle.remarks || undefined : undefined}>
                <StatusBadge status={getWorkflowStatus(vehicle)} />
              </span>
            ),
          },
          {
            key: "assignee",
            header: "Assignee",
            render: (vehicle) => formatActorName(getWorkflowAssignee(vehicle)),
          },
          {
            key: "actions",
            header: "Actions",
            render: (vehicle) => (
              <div className="flex flex-wrap gap-3">
                <Link href={APP_ROUTES.vehicleDetails(vehicle.id)} className="font-medium text-slate-600">
                  Details
                </Link>
                <Link href={`/vehicles/${vehicle.id}`} className="font-medium text-[var(--color-primary)]">
                  Edit
                </Link>
                {/* <button
                  type="button"
                  className="font-medium text-slate-700"
                  onClick={() => setSelectedVehicle(vehicle)}
                >
                  Assign driver
                </button> */}
                {userRole === "superadmin" ? (
                  <button
                    type="button"
                    className="font-medium text-rose-600"
                    onClick={() => handleDelete(vehicle)}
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
      {selectedVehicle ? (
        <AssignDriverDialog vehicle={selectedVehicle} open={Boolean(selectedVehicle)} onClose={() => setSelectedVehicle(null)} />
      ) : null}
    </div>
  );
}
