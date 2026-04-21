"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDriversQuery } from "@/features/drivers/hooks";
import { vehicleSchema, type VehicleFormValues } from "@/features/vehicles/schemas/vehicle-schema";
import { getErrorMessage } from "@/lib/utils/errors";

const VEHICLE_TYPE_OPTIONS = [
  { value: "Truck", label: "Truck" },
  { value: "Trailer", label: "Trailer" },
  { value: "Container", label: "Container" },
  { value: "Pickup", label: "Pickup" },
  { value: "Van", label: "Van" },
  { value: "Mazda", label: "Mazda" },
  { value: "Tanker", label: "Tanker" },
] as const;

export function VehicleForm({
  defaultValues,
  onSubmit,
  loading,
}: {
  defaultValues?: Partial<VehicleFormValues>;
  onSubmit: (values: VehicleFormValues) => Promise<void>;
  loading?: boolean;
}) {
  const driversQuery = useDriversQuery();
  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      vehicleNumber: defaultValues?.vehicleNumber ?? "",
      type: defaultValues?.type ?? "",
      driverId: defaultValues?.driverId ?? "",
    },
  });

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          label="Vehicle number"
          htmlFor="vehicleNumber"
          error={form.formState.errors.vehicleNumber?.message}
        >
          <Input id="vehicleNumber" {...form.register("vehicleNumber")} />
        </FormField>
        <FormField label="Type" htmlFor="type" error={form.formState.errors.type?.message}>
          <Select id="type" {...form.register("type")}>
            <option value="">Select vehicle type</option>
            {VEHICLE_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <FormField label="Assigned driver" htmlFor="driverId" hint="Optional for new vehicles">
        <Select id="driverId" {...form.register("driverId")} disabled={driversQuery.isLoading}>
          <option value="">Unassigned</option>
          {(driversQuery.data ?? []).map((driver) => (
            <option key={driver.id} value={driver.id}>
              {driver.name}
            </option>
          ))}
        </Select>
      </FormField>
      {driversQuery.isError ? (
        <p className="text-sm text-amber-700">{getErrorMessage(driversQuery.error, "Unable to load drivers.")}</p>
      ) : null}
      <SubmitButton loading={loading}>Save vehicle</SubmitButton>
    </form>
  );
}
