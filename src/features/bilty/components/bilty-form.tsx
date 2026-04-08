"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDriversQuery } from "@/features/drivers/hooks";
import { useVehiclesQuery } from "@/features/vehicles/hooks";
import { biltySchema, type BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";

export function BiltyForm({
  onSubmit,
  loading,
}: {
  onSubmit: (values: BiltyFormValues) => Promise<void>;
  loading?: boolean;
}) {
  const driversQuery = useDriversQuery();
  const vehiclesQuery = useVehiclesQuery();
  const form = useForm<BiltyFormValues>({
    resolver: zodResolver(biltySchema),
    defaultValues: {
      vehicleId: "",
      driverId: "",
      origin: "",
      destination: "",
      route: "",
    },
  });

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Vehicle" htmlFor="vehicleId" error={form.formState.errors.vehicleId?.message}>
          <Select id="vehicleId" {...form.register("vehicleId")} disabled={vehiclesQuery.isLoading}>
            <option value="">Select vehicle</option>
            {(vehiclesQuery.data ?? []).map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.vehicleNumber}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Driver" htmlFor="driverId" error={form.formState.errors.driverId?.message}>
          <Select id="driverId" {...form.register("driverId")} disabled={driversQuery.isLoading}>
            <option value="">Select driver</option>
            {(driversQuery.data ?? []).map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Origin" htmlFor="origin" error={form.formState.errors.origin?.message}>
          <Input id="origin" {...form.register("origin")} />
        </FormField>
        <FormField label="Destination" htmlFor="destination" error={form.formState.errors.destination?.message}>
          <Input id="destination" {...form.register("destination")} />
        </FormField>
      </div>
      <FormField label="Route" htmlFor="route" error={form.formState.errors.route?.message}>
        <Input id="route" placeholder="Lahore to Karachi via M-5" {...form.register("route")} />
      </FormField>
      <SubmitButton loading={loading}>Create bilty</SubmitButton>
    </form>
  );
}
