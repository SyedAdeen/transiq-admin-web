"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { driverSchema, type DriverFormValues } from "@/features/drivers/schemas/driver-schema";

export function DriverForm({
  defaultValues,
  onSubmit,
  loading,
}: {
  defaultValues?: Partial<DriverFormValues>;
  onSubmit: (values: DriverFormValues) => Promise<void>;
  loading?: boolean;
}) {
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      fatherName: defaultValues?.fatherName ?? "",
      cnic: defaultValues?.cnic ?? "",
      phoneNumber: defaultValues?.phoneNumber ?? "",
      licenseNumber: defaultValues?.licenseNumber ?? "",
    },
  });

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Name" htmlFor="name" error={form.formState.errors.name?.message}>
          <Input id="name" {...form.register("name")} />
        </FormField>
        <FormField label="Father name" htmlFor="fatherName" error={form.formState.errors.fatherName?.message}>
          <Input id="fatherName" {...form.register("fatherName")} />
        </FormField>
        <FormField label="CNIC" htmlFor="cnic" error={form.formState.errors.cnic?.message} hint="13 digits only">
          <Input id="cnic" inputMode="numeric" {...form.register("cnic")} />
        </FormField>
        <FormField label="Phone number" htmlFor="phoneNumber" error={form.formState.errors.phoneNumber?.message}>
          <Input id="phoneNumber" {...form.register("phoneNumber")} />
        </FormField>
      </div>
      <FormField
        label="License number"
        htmlFor="licenseNumber"
        error={form.formState.errors.licenseNumber?.message}
      >
        <Input id="licenseNumber" {...form.register("licenseNumber")} />
      </FormField>
      <SubmitButton loading={loading}>Save driver</SubmitButton>
    </form>
  );
}
