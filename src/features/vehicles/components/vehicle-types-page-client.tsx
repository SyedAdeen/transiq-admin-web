"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useToast } from "@/components/feedback/toast-provider";
import { FormField } from "@/components/forms/form-field";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/features/auth/store/auth-store";
import {
  useCreateVehicleTypeMutation,
  useDeleteVehicleTypeMutation,
  useUpdateVehicleTypeMutation,
  useVehicleTypesQuery,
} from "@/features/vehicles/hooks";
import type { VehicleType } from "@/features/vehicles/types";
import { canManageVehicleTypes } from "@/features/vehicles/utils/vehicle-types";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { useToastError } from "@/hooks/use-toast-error";
import { getErrorMessage } from "@/lib/utils/errors";

const vehicleTypeFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  isActive: z.boolean(),
});

type VehicleTypeFormValues = z.infer<typeof vehicleTypeFormSchema>;

export function VehicleTypesPageClient() {
  const userRole = useAuthStore((state) => state.user?.role);
  const canManage = canManageVehicleTypes(userRole);
  const vehicleTypesQuery = useVehicleTypesQuery();
  const createMutation = useCreateVehicleTypeMutation();
  const updateMutation = useUpdateVehicleTypeMutation();
  const deleteMutation = useDeleteVehicleTypeMutation();
  const { confirm } = useConfirmDialog();
  const { pushToast } = useToast();
  const showError = useToastError();
  const [editingVehicleType, setEditingVehicleType] = useState<VehicleType | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const sortedVehicleTypes = useMemo(
    () =>
      [...(vehicleTypesQuery.data ?? [])].sort((first, second) => {
        if (first.isDefault !== second.isDefault) {
          return first.isDefault ? -1 : 1;
        }

        if (first.isActive !== second.isActive) {
          return first.isActive ? -1 : 1;
        }

        return first.name.localeCompare(second.name);
      }),
    [vehicleTypesQuery.data],
  );

  function openCreateEditor() {
    setEditingVehicleType(null);
    setIsEditorOpen(true);
  }

  function openEditEditor(vehicleType: VehicleType) {
    if (vehicleType.isDefault || !canManage) {
      return;
    }

    setEditingVehicleType(vehicleType);
    setIsEditorOpen(true);
  }

  async function handleDelete(vehicleType: VehicleType) {
    if (vehicleType.isDefault || !canManage) {
      return;
    }

    const accepted = await confirm({
      title: `Delete ${vehicleType.name}?`,
      description: "This custom vehicle type will be deactivated for your tenant.",
      confirmLabel: "Delete",
      tone: "danger",
    });

    if (!accepted) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(vehicleType.id);
      pushToast({ title: "Vehicle type deleted", tone: "success" });
    } catch (error) {
      showError(error, "Unable to delete vehicle type");
    }
  }

  async function handleSave(values: VehicleTypeFormValues) {
    try {
      if (editingVehicleType) {
        await updateMutation.mutateAsync({
          id: editingVehicleType.id,
          payload: {
            name: values.name.trim(),
            isActive: values.isActive,
          },
        });
        pushToast({ title: "Vehicle type updated", tone: "success" });
      } else {
        await createMutation.mutateAsync({ name: values.name.trim() });
        pushToast({ title: "Vehicle type created", tone: "success" });
      }

      setIsEditorOpen(false);
      setEditingVehicleType(null);
    } catch (error) {
      showError(error, editingVehicleType ? "Unable to update vehicle type" : "Unable to create vehicle type");
    }
  }

  if (vehicleTypesQuery.isLoading) {
    return <LoadingState label="Loading vehicle types..." />;
  }

  if (vehicleTypesQuery.isError) {
    return <ErrorState description={getErrorMessage(vehicleTypesQuery.error)} onRetry={() => vehicleTypesQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet settings"
        title="Vehicle Types"
        description="Manage tenant-specific vehicle types while keeping global defaults available for selection."
        actions={
          canManage ? (
            <Button type="button" onClick={openCreateEditor}>
              Create Vehicle Type
            </Button>
          ) : null
        }
      />

      <DataTable
        data={sortedVehicleTypes}
        rowKey={(vehicleType) => vehicleType.id}
        empty={
          <EmptyState
            title="No vehicle types found"
            description="Vehicle types will appear here once defaults or tenant custom types are available."
            action={
              canManage ? (
                <Button type="button" onClick={openCreateEditor}>
                  Create Vehicle Type
                </Button>
              ) : null
            }
          />
        }
        columns={[
          { key: "name", header: "Name", render: (vehicleType) => <strong>{vehicleType.name}</strong> },
          {
            key: "type",
            header: "Type",
            render: (vehicleType) => (
              <span className="inline-flex rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-semibold text-slate-700">
                {vehicleType.isDefault ? "Default" : "Custom"}
              </span>
            ),
          },
          {
            key: "status",
            header: "Status",
            render: (vehicleType) => (
              <span className={vehicleType.isActive ? "font-medium text-emerald-700" : "font-medium text-slate-500"}>
                {vehicleType.isActive ? "Active" : "Inactive"}
              </span>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            render: (vehicleType) => {
              const canEditRow = canManage && !vehicleType.isDefault;

              if (!canManage) {
                return <span className="text-slate-400">-</span>;
              }

              return (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="font-medium text-[var(--color-primary)] disabled:text-slate-400"
                    onClick={() => openEditEditor(vehicleType)}
                    disabled={!canEditRow || updateMutation.isPending}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="font-medium text-rose-600 disabled:text-slate-400"
                    onClick={() => handleDelete(vehicleType)}
                    disabled={!canEditRow || deleteMutation.isPending}
                  >
                    Delete
                  </button>
                </div>
              );
            },
          },
        ]}
      />

      {isEditorOpen ? (
        <VehicleTypeEditorDialog
          vehicleType={editingVehicleType}
          loading={createMutation.isPending || updateMutation.isPending}
          onCancel={() => {
            setIsEditorOpen(false);
            setEditingVehicleType(null);
          }}
          onSubmit={handleSave}
        />
      ) : null}
    </div>
  );
}

function VehicleTypeEditorDialog({
  vehicleType,
  loading,
  onCancel,
  onSubmit,
}: {
  vehicleType: VehicleType | null;
  loading: boolean;
  onCancel: () => void;
  onSubmit: (values: VehicleTypeFormValues) => Promise<void>;
}) {
  const form = useForm<VehicleTypeFormValues>({
    resolver: zodResolver(vehicleTypeFormSchema),
    defaultValues: {
      name: vehicleType?.name ?? "",
      isActive: vehicleType?.isActive ?? true,
    },
  });
  useClearFieldErrorsOnChange(form);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div aria-modal="true" role="dialog" className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-slate-950">{vehicleType ? "Edit vehicle type" : "Create vehicle type"}</h2>

        <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField label="Name" htmlFor="vehicle-type-name" error={form.formState.errors.name?.message} required>
            <Input id="vehicle-type-name" {...form.register("name")} />
          </FormField>
          {vehicleType ? (
            <FormField label="Status" htmlFor="vehicle-type-active">
              <label className="flex min-h-[42px] items-center gap-3 text-sm font-medium text-slate-700">
                <input id="vehicle-type-active" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("isActive")} />
                <span>Active</span>
              </label>
            </FormField>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Save vehicle type
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
