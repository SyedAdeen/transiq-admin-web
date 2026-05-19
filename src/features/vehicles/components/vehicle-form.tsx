"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { Controller, useForm, useWatch, type DefaultValues } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { SearchableSelect } from "@/components/forms/searchable-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDriversQuery } from "@/features/drivers/hooks";
import { vehicleSchema, type VehicleFormValues } from "@/features/vehicles/schemas/vehicle-schema";
import { vehicleBrandOptions, vehicleColorOptions } from "@/features/vehicles/utils/vehicle-options";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic } from "@/lib/utils/format";

const VEHICLE_TYPE_OPTIONS = [
  { value: "Truck", label: "Truck" },
  { value: "Trailer", label: "Trailer" },
  { value: "Container", label: "Container" },
  { value: "Pickup", label: "Pickup" },
  { value: "Van", label: "Van" },
  { value: "Mazda", label: "Mazda" },
  { value: "Tanker", label: "Tanker" },
] as const;

function isFile(value: VehicleFormValues["registrationCardFront"] | undefined): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

function getInputDateValue(value?: string | null) {
  if (!value) {
    return "";
  }

  const directMatch = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];

  if (directMatch) {
    return directMatch;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

function getImageFieldFileName(value?: File | string) {
  if (!value) {
    return "No file selected";
  }

  if (isFile(value)) {
    return value.name;
  }

  try {
    const url = new URL(value);
    const segment = url.pathname.split("/").filter(Boolean).pop();
    return segment || "Existing image";
  } catch {
    return "Existing image";
  }
}

function keepDigitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function getOptionsWithCurrent(options: ReadonlyArray<{ value: string; label: string }>, currentValue?: string) {
  if (!currentValue || options.some((option) => option.value === currentValue)) {
    return options;
  }

  return [{ value: currentValue, label: currentValue }, ...options];
}

function getVehicleFormDefaults(defaultValues?: Partial<VehicleFormValues>): DefaultValues<VehicleFormValues> {
  return {
    vehicleNumber: defaultValues?.vehicleNumber ?? "",
    type: defaultValues?.type ?? "",
    driverId: defaultValues?.driverId ?? "",
    registrationCardFront: defaultValues?.registrationCardFront ?? "",
    registrationCardBack: defaultValues?.registrationCardBack ?? "",
    ownerName: defaultValues?.ownerName ?? "",
    fatherHusbandName: defaultValues?.fatherHusbandName ?? "",
    cnic: formatCnic(defaultValues?.cnic),
    engineNumber: defaultValues?.engineNumber ?? "",
    chassisNumber: defaultValues?.chassisNumber ?? "",
    importPurchaseDate: getInputDateValue(defaultValues?.importPurchaseDate),
    registrationDate: getInputDateValue(defaultValues?.registrationDate),
    make: defaultValues?.make ?? "",
    seatingCapacity: defaultValues?.seatingCapacity ?? "",
    makerName: defaultValues?.makerName ?? "",
    horsePowerCc: defaultValues?.horsePowerCc ?? "",
    bodyType: defaultValues?.bodyType ?? "",
    manufacturingYear: defaultValues?.manufacturingYear ?? "",
    color: defaultValues?.color ?? "",
    fuelCapacity: defaultValues?.fuelCapacity ?? "",
    taxPaidUpTo: getInputDateValue(defaultValues?.taxPaidUpTo),
    taxPaidLifetime: defaultValues?.taxPaidLifetime ?? false,
  };
}

function RegistrationCardUploadField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: "registrationCardFront" | "registrationCardBack";
  label: string;
  value?: File | string;
  error?: string;
  onChange: (value: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previewUrl = useMemo(() => {
    if (!value) {
      return "";
    }

    return isFile(value) ? URL.createObjectURL(value) : value;
  }, [value]);

  useEffect(() => {
    if (!previewUrl || !isFile(value)) {
      return;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl, value]);

  const helperText = value
    ? isFile(value)
      ? "Selected image is ready to submit."
      : "Existing uploaded image is shown below."
    : undefined;

  return (
    <FormField label={label} htmlFor={id} error={error} hint={helperText}>
      <div className="space-y-3">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              onChange(file);
            }

            event.target.value = "";
          }}
          className="sr-only"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={() => inputRef.current?.click()}>
            Choose image
          </Button>
          <div className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-slate-600">
            <span className="block truncate">{getImageFieldFileName(value)}</span>
          </div>
        </div>
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt={label}
            width={160}
            height={112}
            unoptimized
            className="h-28 w-40 rounded-2xl border border-[var(--color-border)] bg-white object-contain p-2"
          />
        ) : null}
      </div>
    </FormField>
  );
}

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
    defaultValues: getVehicleFormDefaults(defaultValues),
  });

  useEffect(() => {
    form.reset(getVehicleFormDefaults(defaultValues));
  }, [defaultValues, form]);

  const watchedRegistrationCardFront = useWatch({ control: form.control, name: "registrationCardFront" });
  const watchedRegistrationCardBack = useWatch({ control: form.control, name: "registrationCardBack" });
  const watchedTaxPaidLifetime = useWatch({ control: form.control, name: "taxPaidLifetime" }) ?? false;
  const makeOptions = getOptionsWithCurrent(vehicleBrandOptions, defaultValues?.make);
  const makerNameOptions = getOptionsWithCurrent(vehicleBrandOptions, defaultValues?.makerName);
  const colorOptions = getOptionsWithCurrent(vehicleColorOptions, defaultValues?.color);

  function registerDigitsOnlyField(name: "seatingCapacity" | "horsePowerCc" | "manufacturingYear" | "fuelCapacity") {
    return form.register(name, {
      onChange: (event) => {
        form.setValue(name, keepDigitsOnly(event.target.value), {
          shouldDirty: true,
          shouldValidate: true,
        });
      },
    });
  }

  useEffect(() => {
    if (watchedTaxPaidLifetime) {
      form.setValue("taxPaidUpTo", "", { shouldDirty: true, shouldValidate: true });
    }
  }, [form, watchedTaxPaidLifetime]);

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Vehicle Details</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Registration number"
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
          <FormField label="Make" htmlFor="make" error={form.formState.errors.make?.message}>
            <Controller
              control={form.control}
              name="make"
              render={({ field }) => (
                <SearchableSelect
                  id="make"
                  value={field.value}
                  onChange={field.onChange}
                  options={makeOptions}
                  placeholder="Select make"
                  searchPlaceholder="Search make"
                  emptyMessage="No make found."
                />
              )}
            />
          </FormField>
          <FormField label="Maker name" htmlFor="makerName" error={form.formState.errors.makerName?.message}>
            <Controller
              control={form.control}
              name="makerName"
              render={({ field }) => (
                <SearchableSelect
                  id="makerName"
                  value={field.value}
                  onChange={field.onChange}
                  options={makerNameOptions}
                  placeholder="Select maker name"
                  searchPlaceholder="Search maker"
                  emptyMessage="No maker found."
                />
              )}
            />
          </FormField>
          <FormField label="Body type" htmlFor="bodyType" error={form.formState.errors.bodyType?.message}>
            <Input id="bodyType" {...form.register("bodyType")} />
          </FormField>
          <FormField label="Color" htmlFor="color" error={form.formState.errors.color?.message}>
            <Controller
              control={form.control}
              name="color"
              render={({ field }) => (
                <SearchableSelect
                  id="color"
                  value={field.value}
                  onChange={field.onChange}
                  options={colorOptions}
                  placeholder="Select color"
                  searchPlaceholder="Search color"
                  emptyMessage="No color found."
                />
              )}
            />
          </FormField>
          <FormField
            label="Seating capacity"
            htmlFor="seatingCapacity"
            error={form.formState.errors.seatingCapacity?.message}
          >
            <Input id="seatingCapacity" inputMode="numeric" pattern="[0-9]*" {...registerDigitsOnlyField("seatingCapacity")} />
          </FormField>
          <FormField label="Horse power/CC" htmlFor="horsePowerCc" error={form.formState.errors.horsePowerCc?.message}>
            <Input id="horsePowerCc" inputMode="numeric" pattern="[0-9]*" {...registerDigitsOnlyField("horsePowerCc")} />
          </FormField>
          <FormField
            label="Manufacturing year"
            htmlFor="manufacturingYear"
            error={form.formState.errors.manufacturingYear?.message}
          >
            <Input
              id="manufacturingYear"
              inputMode="numeric"
              maxLength={4}
              pattern="[0-9]*"
              {...registerDigitsOnlyField("manufacturingYear")}
            />
          </FormField>
          <FormField label="Fuel capacity (ltr)" htmlFor="fuelCapacity" error={form.formState.errors.fuelCapacity?.message}>
            <Input id="fuelCapacity" inputMode="numeric" pattern="[0-9]*" {...registerDigitsOnlyField("fuelCapacity")} />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Registration Details</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <RegistrationCardUploadField
            id="registrationCardFront"
            label="Registration Card Front"
            value={watchedRegistrationCardFront}
            error={form.formState.errors.registrationCardFront?.message}
            onChange={(value) => form.setValue("registrationCardFront", value, { shouldDirty: true, shouldValidate: true })}
          />
          <RegistrationCardUploadField
            id="registrationCardBack"
            label="Registration Card Back"
            value={watchedRegistrationCardBack}
            error={form.formState.errors.registrationCardBack?.message}
            onChange={(value) => form.setValue("registrationCardBack", value, { shouldDirty: true, shouldValidate: true })}
          />
          <FormField label="Owner name" htmlFor="ownerName" error={form.formState.errors.ownerName?.message}>
            <Input id="ownerName" {...form.register("ownerName")} />
          </FormField>
          <FormField
            label="Father/husband name"
            htmlFor="fatherHusbandName"
            error={form.formState.errors.fatherHusbandName?.message}
          >
            <Input id="fatherHusbandName" {...form.register("fatherHusbandName")} />
          </FormField>
          <FormField label="CNIC" htmlFor="cnic" error={form.formState.errors.cnic?.message} hint="Use 12345-1234567-1 format">
            <Input
              id="cnic"
              inputMode="numeric"
              maxLength={15}
              placeholder="31202-9999102-2"
              {...form.register("cnic", {
                onChange: (event) => {
                  form.setValue("cnic", formatCnic(event.target.value), {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Engine number" htmlFor="engineNumber" error={form.formState.errors.engineNumber?.message}>
            <Input id="engineNumber" {...form.register("engineNumber")} />
          </FormField>
          <FormField label="Chassis number" htmlFor="chassisNumber" error={form.formState.errors.chassisNumber?.message}>
            <Input id="chassisNumber" {...form.register("chassisNumber")} />
          </FormField>
          <FormField
            label="Import/purchase date"
            htmlFor="importPurchaseDate"
            error={form.formState.errors.importPurchaseDate?.message}
          >
            <Input id="importPurchaseDate" type="date" {...form.register("importPurchaseDate")} />
          </FormField>
          <FormField
            label="Registration date"
            htmlFor="registrationDate"
            error={form.formState.errors.registrationDate?.message}
          >
            <Input id="registrationDate" type="date" {...form.register("registrationDate")} />
          </FormField>
          <FormField label="Tax paid lifetime" htmlFor="taxPaidLifetime">
            <div className="flex min-h-[42px] items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-700">
              <input id="taxPaidLifetime" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("taxPaidLifetime")} />
              <span>Lifetime tax paid</span>
            </div>
          </FormField>
          <FormField label="Tax paid up to" htmlFor="taxPaidUpTo" error={form.formState.errors.taxPaidUpTo?.message}>
            <Input id="taxPaidUpTo" type="date" disabled={watchedTaxPaidLifetime} {...form.register("taxPaidUpTo")} />
          </FormField>
        </div>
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
