"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { SearchInput } from "@/components/ui/search-input";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useToast } from "@/components/feedback/toast-provider";
import { useToastError } from "@/hooks/use-toast-error";
import { APP_ROUTES } from "@/lib/constants/routes";
import { buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic } from "@/lib/utils/format";

import { AssignDriverDialog } from "@/features/vehicles/components/assign-driver-dialog";
import { useDeleteVehicleMutation, useVehiclesQuery } from "@/features/vehicles/hooks";
import type { Vehicle } from "@/features/vehicles/types";

export function VehiclesPageClient() {
  const [search, setSearch] = useState("");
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
        vehicle.type,
        vehicle.ownerName ?? "",
        vehicle.cnic ?? "",
        vehicle.engineNumber ?? "",
        vehicle.chassisNumber ?? "",
        vehicle.make ?? "",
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
          { key: "number", header: "Vehicle number", render: (vehicle) => <strong>{vehicle.vehicleNumber}</strong> },
          { key: "type", header: "Type", render: (vehicle) => vehicle.type },
          {
            key: "owner",
            header: "Registration owner",
            render: (vehicle) => vehicle.ownerName ? `${vehicle.ownerName} (${formatCnic(vehicle.cnic)})` : "N/A",
          },
          {
            key: "driver",
            header: "Assigned driver",
            render: (vehicle) => vehicle.driver?.name ?? "Unassigned",
          },
          {
            key: "actions",
            header: "Actions",
            render: (vehicle) => (
              <div className="flex flex-wrap gap-3">
                <Link href={`/vehicles/${vehicle.id}`} className="font-medium text-[var(--color-primary)]">
                  Edit
                </Link>
                <button
                  type="button"
                  className="font-medium text-slate-700"
                  onClick={() => setSelectedVehicle(vehicle)}
                >
                  Assign driver
                </button>
                <button
                  type="button"
                  className="font-medium text-rose-600"
                  onClick={() => handleDelete(vehicle)}
                  disabled={deleteMutation.isPending}
                >
                  Delete
                </button>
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
