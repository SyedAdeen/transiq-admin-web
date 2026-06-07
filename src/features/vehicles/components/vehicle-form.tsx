"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch, type DefaultValues } from "react-hook-form";

import { DateInput } from "@/components/forms/date-input";
import { handleEnterKeyAsNextField } from "@/components/forms/form-keyboard";
import { FormField } from "@/components/forms/form-field";
import { SearchableSelect } from "@/components/forms/searchable-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useVehicleTypesQuery } from "@/features/vehicles/hooks";
import { vehicleSchema, type VehicleFormValues } from "@/features/vehicles/schemas/vehicle-schema";
import { vehicleBrandOptions, vehicleColorOptions } from "@/features/vehicles/utils/vehicle-options";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { cn } from "@/lib/utils/cn";
import { formatCnic } from "@/lib/utils/format";

const FUEL_TYPE_OPTIONS = [
  { value: "Petrol", label: "Petrol" },
  { value: "Diesel", label: "Diesel" },
  { value: "CNG", label: "CNG" },
  { value: "Electric", label: "Electric" },
] as const;

const formGridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-3";
const imageGridClassName = "grid gap-4 md:grid-cols-2";
const manufacturingYearOptions = Array.from({ length: new Date().getFullYear() - 1949 }, (_, index) => String(new Date().getFullYear() - index));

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

function keepDigitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function formatRegistrationNumber(value?: string | null) {
  const normalized = (value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  let letters = "";
  let digits = "";
  let digitEntryStarted = false;

  for (const character of normalized) {
    if (/\d/.test(character)) {
      digitEntryStarted = true;

      if (letters && digits.length < 4) {
        digits += character;
      }

      continue;
    }

    if (!digitEntryStarted && letters.length < 4) {
      letters += character;
    }
  }

  return digits ? `${letters}-${digits}` : letters;
}

function getOptionsWithCurrent(options: ReadonlyArray<{ value: string; label: string }>, currentValue?: string) {
  if (!currentValue || options.some((option) => option.value === currentValue)) {
    return options;
  }

  return [{ value: currentValue, label: currentValue }, ...options];
}

function getVehicleFormDefaults(defaultValues?: Partial<VehicleFormValues>): DefaultValues<VehicleFormValues> {
  return {
    vehicleNumber: formatRegistrationNumber(defaultValues?.vehicleNumber),
    vehicleTypeId: defaultValues?.vehicleTypeId ?? "",
    type: defaultValues?.type ?? "",
    ready: defaultValues?.ready ?? "no",
    remarks: defaultValues?.remarks ?? "",
    registrationCardFront: defaultValues?.registrationCardFront ?? "",
    registrationCardBack: defaultValues?.registrationCardBack ?? "",
    ownershipType: defaultValues?.ownershipType ?? (defaultValues?.companyName ? "company" : "independent"),
    companyName: defaultValues?.companyName ?? "",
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
    manufacturingYear: defaultValues?.manufacturingYear ?? "",
    color: defaultValues?.color ?? "",
    fuelType: defaultValues?.fuelType,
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
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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

  const fieldError = error && !value ? "No file chosen" : error;

  return (
    <>
      <FormField label={label} htmlFor={id} error={fieldError} required>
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
            <Button
              type="button"
              variant="secondary"
              className="h-9 w-full px-3 py-0 sm:w-auto"
              onClick={() => inputRef.current?.click()}
            >
              Choose image
            </Button>
          </div>
          {previewUrl ? (
            <span
              role="button"
              tabIndex={0}
              className="block w-fit cursor-zoom-in"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsPreviewOpen(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setIsPreviewOpen(true);
                }
              }}
            >
              <Image
                src={previewUrl}
                alt={label}
                width={224}
                height={144}
                unoptimized
                className="h-36 w-56 rounded-2xl border border-[var(--color-border)] bg-white object-contain p-2"
              />
            </span>
          ) : null}
        </div>
      </FormField>
      {previewUrl && isPreviewOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={() => setIsPreviewOpen(false)}
        >
          <div className="max-h-full max-w-5xl rounded-2xl bg-white p-3" onClick={(event) => event.stopPropagation()}>
            <Image
              src={previewUrl}
              alt={label}
              width={960}
              height={720}
              unoptimized
              className="max-h-[80vh] w-auto max-w-full object-contain"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

export function VehicleForm({
  defaultValues,
  onSubmit,
  loading,
  requestSection,
  submitLabel = "Save vehicle",
  submitDisabled,
}: {
  defaultValues?: Partial<VehicleFormValues>;
  onSubmit: (values: VehicleFormValues) => Promise<void>;
  loading?: boolean;
  requestSection?: React.ReactNode;
  submitLabel?: string;
  submitDisabled?: boolean;
}) {
  const vehicleTypesQuery = useVehicleTypesQuery();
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
  const watchedOwnershipType = useWatch({ control: form.control, name: "ownershipType" }) ?? "independent";
  const watchedFuelType = useWatch({ control: form.control, name: "fuelType" }) ?? "";
  const watchedReady = useWatch({ control: form.control, name: "ready" }) ?? "no";
  const watchedVehicleTypeId = useWatch({ control: form.control, name: "vehicleTypeId" }) ?? "";
  const makeOptions = getOptionsWithCurrent(vehicleBrandOptions, defaultValues?.make);
  const colorOptions = getOptionsWithCurrent(vehicleColorOptions, defaultValues?.color);
  const fuelCapacityUnit = watchedFuelType === "Electric" ? "kWh" : watchedFuelType === "CNG" ? "kg" : "ltr";
  const defaultVehicleTypeId = defaultValues?.vehicleTypeId;
  const defaultVehicleTypeName = defaultValues?.type;
  const vehicleTypeOptions = useMemo(() => {
    const options = vehicleTypesQuery.data ?? [];

    if (!defaultVehicleTypeId || !defaultVehicleTypeName || options.some((vehicleType) => vehicleType.id === defaultVehicleTypeId)) {
      return options;
    }

    return [
      {
        id: defaultVehicleTypeId,
        tenantId: null,
        name: defaultVehicleTypeName,
        isDefault: false,
        isActive: true,
      },
      ...options,
    ];
  }, [defaultVehicleTypeId, defaultVehicleTypeName, vehicleTypesQuery.data]);
  const selectedVehicleType = vehicleTypeOptions.find((vehicleType) => vehicleType.id === watchedVehicleTypeId);

  useClearFieldErrorsOnChange(form);

  function registerDigitsOnlyField(name: "seatingCapacity" | "horsePowerCc" | "fuelCapacity") {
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

  useEffect(() => {
    if (selectedVehicleType && form.getValues("type") !== selectedVehicleType.name) {
      form.setValue("type", selectedVehicleType.name, { shouldDirty: true });
    }
  }, [form, selectedVehicleType]);

  return (
    <form className="space-y-4" onKeyDown={handleEnterKeyAsNextField} onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Vehicle Details</h2>
        </div>
        <div className={formGridClassName}>
          <FormField
            label="Registration number"
            htmlFor="vehicleNumber"
            error={form.formState.errors.vehicleNumber?.message}
            hint="Use up to 4 letters, then up to 4 digits"
            required
          >
            <Input
              id="vehicleNumber"
              maxLength={12}
              placeholder="ABCD-1919"
              {...form.register("vehicleNumber", {
                onChange: (event) => {
                  form.setValue("vehicleNumber", formatRegistrationNumber(event.target.value), {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                },
              })}
            />
          </FormField>
          <input type="hidden" {...form.register("type")} />
          <FormField
            label="Vehicle type"
            htmlFor="vehicleTypeId"
            error={form.formState.errors.vehicleTypeId?.message}
            hint={!defaultValues?.vehicleTypeId && defaultValues?.type ? `` : undefined}
            required
          >
            <Select id="vehicleTypeId" {...form.register("vehicleTypeId")} disabled={vehicleTypesQuery.isLoading}>
              <option value="">Select vehicle type</option>
              {vehicleTypeOptions.map((vehicleType) => (
                <option key={vehicleType.id} value={vehicleType.id}>
                  {vehicleType.name}
                </option>
              ))}
            </Select>
            {vehicleTypesQuery.isError ? <p className="mt-1 text-xs text-amber-700">Unable to load vehicle types.</p> : null}
          </FormField>
          <FormField label="Ready to move" htmlFor="ready" error={form.formState.errors.ready?.message} required>
            <Select id="ready" {...form.register("ready")}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </Select>
          </FormField>
          {watchedReady === "no" ? (
            <FormField label="Remarks" htmlFor="remarks" error={form.formState.errors.remarks?.message}>
              <Input id="remarks" {...form.register("remarks")} />
            </FormField>
          ) : null}
          <FormField label="Make" htmlFor="make" error={form.formState.errors.make?.message} required>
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
          <FormField label="Maker name" htmlFor="makerName" error={form.formState.errors.makerName?.message} required>
            <Input id="makerName" maxLength={30} {...form.register("makerName")} />
          </FormField>
          <FormField label="Color" htmlFor="color" error={form.formState.errors.color?.message} required>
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
            required
          >
            <Input id="seatingCapacity" inputMode="numeric" pattern="[0-9]*" {...registerDigitsOnlyField("seatingCapacity")} />
          </FormField>
          <FormField label="Horse power/CC" htmlFor="horsePowerCc" error={form.formState.errors.horsePowerCc?.message} required>
            <Input id="horsePowerCc" inputMode="numeric" pattern="[0-9]*" {...registerDigitsOnlyField("horsePowerCc")} />
          </FormField>
          <FormField
            label="Manufacturing year"
            htmlFor="manufacturingYear"
            error={form.formState.errors.manufacturingYear?.message}
            required
          >
            <Select id="manufacturingYear" {...form.register("manufacturingYear")}>
              <option value="">Select year</option>
              {manufacturingYearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Fuel type" htmlFor="fuelType" error={form.formState.errors.fuelType?.message} required>
            <Select id="fuelType" {...form.register("fuelType")}>
              <option value="">Select fuel type</option>
              {FUEL_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label={`Fuel capacity (${fuelCapacityUnit})`} htmlFor="fuelCapacity" error={form.formState.errors.fuelCapacity?.message} required>
            <Input id="fuelCapacity" inputMode="numeric" pattern="[0-9]*" {...registerDigitsOnlyField("fuelCapacity")} />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Registration Details</h2>
        </div>
        <div className={formGridClassName}>
          <div className={cn("md:col-span-2 lg:col-span-3", imageGridClassName)}>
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
          </div>
          <div className="flex min-h-[42px] items-center gap-4 text-sm font-medium text-slate-700">
            <label className="flex items-center gap-2">
              <input type="radio" value="independent" className="h-4 w-4 border-slate-300" {...form.register("ownershipType")} />
              <span>Independent vehicle</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" value="company" className="h-4 w-4 border-slate-300" {...form.register("ownershipType")} />
              <span>Company vehicle</span>
            </label>
          </div>
          {watchedOwnershipType === "company" ? (
            <FormField label="Company name" htmlFor="companyName" error={form.formState.errors.companyName?.message} required>
              <Input id="companyName" {...form.register("companyName")} />
            </FormField>
          ) : (
            <>
              <FormField label="Owner name" htmlFor="ownerName" error={form.formState.errors.ownerName?.message} required>
                <Input id="ownerName" {...form.register("ownerName")} />
              </FormField>
              <FormField
                label="Father/husband name"
                htmlFor="fatherHusbandName"
                error={form.formState.errors.fatherHusbandName?.message}
                required
              >
                <Input id="fatherHusbandName" {...form.register("fatherHusbandName")} />
              </FormField>
              <FormField label="CNIC" htmlFor="cnic" error={form.formState.errors.cnic?.message} hint="Use 12345-1234567-1 format" required>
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
            </>
          )}
          <FormField label="Engine number" htmlFor="engineNumber" error={form.formState.errors.engineNumber?.message} required>
            <Input id="engineNumber" {...form.register("engineNumber")} />
          </FormField>
          <FormField label="Chassis number" htmlFor="chassisNumber" error={form.formState.errors.chassisNumber?.message} required>
            <Input id="chassisNumber" {...form.register("chassisNumber")} />
          </FormField>
          <FormField
            label="Import/purchase date"
            htmlFor="importPurchaseDate"
            error={form.formState.errors.importPurchaseDate?.message}
            required
          >
            <DateInput id="importPurchaseDate" type="date" {...form.register("importPurchaseDate")} />
          </FormField>
          <FormField
            label="Registration date"
            htmlFor="registrationDate"
            error={form.formState.errors.registrationDate?.message}
            required
          >
            <DateInput id="registrationDate" type="date" {...form.register("registrationDate")} />
          </FormField>
          <label htmlFor="taxPaidLifetime" className="flex min-h-[42px] items-center gap-3 text-sm font-medium text-slate-700">
            <input id="taxPaidLifetime" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("taxPaidLifetime")} />
            <span>Lifetime tax paid</span>
          </label>
          <FormField label="Tax paid up to" htmlFor="taxPaidUpTo" error={form.formState.errors.taxPaidUpTo?.message} required={!watchedTaxPaidLifetime}>
            <DateInput id="taxPaidUpTo" type="date" disabled={watchedTaxPaidLifetime} {...form.register("taxPaidUpTo")} />
          </FormField>
        </div>
      </div>
      {requestSection}
      <SubmitButton loading={loading} disabled={submitDisabled}>{submitLabel}</SubmitButton>
    </form>
  );
}
