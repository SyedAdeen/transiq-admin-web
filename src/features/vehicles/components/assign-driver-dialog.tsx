"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useDriversQuery } from "@/features/drivers/hooks";
import { useAssignDriverMutation } from "@/features/vehicles/hooks";
import {
  assignDriverSchema,
  type AssignDriverFormValues,
} from "@/features/vehicles/schemas/vehicle-schema";
import type { Vehicle } from "@/features/vehicles/types";
import { useToast } from "@/components/feedback/toast-provider";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { useToastError } from "@/hooks/use-toast-error";

export function AssignDriverDialog({
  vehicle,
  open,
  onClose,
}: {
  vehicle: Vehicle;
  open: boolean;
  onClose: () => void;
}) {
  const driversQuery = useDriversQuery();
  const assignMutation = useAssignDriverMutation(vehicle.id);
  const { pushToast } = useToast();
  const showError = useToastError();
  const form = useForm<AssignDriverFormValues>({
    resolver: zodResolver(assignDriverSchema),
    defaultValues: {
      driverId: vehicle.driverId ?? vehicle.driver?.id ?? "",
    },
  });
  useClearFieldErrorsOnChange(form);

  if (!open) {
    return null;
  }

  async function onSubmit(values: AssignDriverFormValues) {
    try {
      await assignMutation.mutateAsync(values);
      pushToast({ title: "Driver assigned", tone: "success" });
      onClose();
    } catch (error) {
      showError(error, "Unable to assign driver");
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/30 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-slate-950">Assign driver</h2>
        <p className="mt-2 text-sm text-slate-600">Select a driver for vehicle {vehicle.vehicleNumber}.</p>
        <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <Select {...form.register("driverId")} disabled={driversQuery.isLoading || assignMutation.isPending}>
            <option value="">Select driver</option>
            {(driversQuery.data ?? []).map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name}
              </option>
            ))}
          </Select>
          <p className="min-h-5 text-xs text-rose-600">{form.formState.errors.driverId?.message ?? " "}</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={assignMutation.isPending}>
              Assign driver
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
