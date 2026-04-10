"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";

import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { driverSchema, type DriverFormValues } from "@/features/drivers/schemas/driver-schema";
import { formatCnic, formatPakPhoneNumber } from "@/lib/utils/format";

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
      cnic: formatCnic(defaultValues?.cnic),
      phoneNumber: formatPakPhoneNumber(defaultValues?.phoneNumber),
      licenseNumber: defaultValues?.licenseNumber ?? "",
    },
  });

  useEffect(() => {
    if (!defaultValues) {
      return;
    }

    form.reset({
      name: defaultValues.name ?? "",
      fatherName: defaultValues.fatherName ?? "",
      cnic: formatCnic(defaultValues.cnic),
      phoneNumber: formatPakPhoneNumber(defaultValues.phoneNumber),
      licenseNumber: defaultValues.licenseNumber ?? "",
    });
  }, [defaultValues, form]);

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Name" htmlFor="name" error={form.formState.errors.name?.message}>
          <Input id="name" {...form.register("name")} />
        </FormField>
        <FormField label="Father name" htmlFor="fatherName" error={form.formState.errors.fatherName?.message}>
          <Input id="fatherName" {...form.register("fatherName")} />
        </FormField>
        <FormField
          label="CNIC"
          htmlFor="cnic"
          error={form.formState.errors.cnic?.message}
          hint="Use 12345-1234567-1 format"
        >
          <Input
            id="cnic"
            inputMode="numeric"
            maxLength={15}
            placeholder="31202-9999102-2"
            {...form.register("cnic", {
              onChange: (event) => {
                form.setValue("cnic", formatCnic(event.target.value), {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              },
            })}
          />
        </FormField>
        <FormField
          label="Phone number"
          htmlFor="phoneNumber"
          error={form.formState.errors.phoneNumber?.message}
          hint="Must start with 03 and contain 11 digits"
        >
          <Input
            id="phoneNumber"
            inputMode="numeric"
            maxLength={11}
            placeholder="03XXXXXXXXX"
            {...form.register("phoneNumber", {
              onChange: (event) => {
                form.setValue("phoneNumber", formatPakPhoneNumber(event.target.value), {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              },
            })}
          />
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
