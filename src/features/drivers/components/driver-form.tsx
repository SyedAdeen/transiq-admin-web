"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { driverSchema, type DriverFormValues } from "@/features/drivers/schemas/driver-schema";
import {
  approvedVehicleTypeOptions,
  bloodGroupOptions,
  emergencyRelationOptions,
  genderOptions,
} from "@/features/drivers/utils/driver-form-mappers";
import { cn } from "@/lib/utils/cn";
import { formatCnic, formatPakPhoneNumber } from "@/lib/utils/format";

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Unable to read file."));
    };

    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });
}

function getImageFieldFileName(value?: string) {
  if (!value) {
    return "No file selected";
  }

  if (value.startsWith("data:")) {
    return "Selected image";
  }

  try {
    const url = new URL(value);
    const segment = url.pathname.split("/").filter(Boolean).pop();
    return segment || "Existing image";
  } catch {
    return "Existing image";
  }
}

function ImageUploadField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: keyof DriverFormValues;
  label: string;
  value?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [isReading, setIsReading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState(getImageFieldFileName(value));

  useEffect(() => {
    setFileName(getImageFieldFileName(value));
  }, [value]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsReading(true);
    setUploadError(null);
    setFileName(file.name);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      onChange(dataUrl);
    } catch {
      setUploadError("Unable to read selected file.");
    } finally {
      setIsReading(false);
      event.target.value = "";
    }
  }

  const helperText = value
    ? value.startsWith("data:image/")
      ? "Selected image is ready to submit."
      : "Existing uploaded image is shown below."
    : undefined;

  return (
    <FormField label={label} htmlFor={String(id)} error={error ?? uploadError ?? undefined} hint={helperText}>
      <div className="space-y-3">
        <input
          ref={inputRef}
          id={String(id)}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={isReading}
          className="sr-only"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => inputRef.current?.click()}
            disabled={isReading}
          >
            {isReading ? "Reading image..." : "Choose image"}
          </Button>
          <div className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-slate-600">
            <span className="block truncate">{fileName}</span>
          </div>
        </div>
        {value ? (
          <Image
            src={value}
            alt={label}
            width={96}
            height={96}
            unoptimized
            className="h-24 w-24 rounded-2xl border border-[var(--color-border)] object-cover"
          />
        ) : null}
      </div>
    </FormField>
  );
}

function ApprovedVehicleTypesField({
  values,
  error,
  onToggle,
}: {
  values: string[];
  error?: string;
  onToggle: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const selectedLabels = approvedVehicleTypeOptions
    .filter((option) => values.includes(option.value))
    .map((option) => option.label)
    .join(", ");

  return (
    <FormField
      label="Approved vehicle types"
      htmlFor="approvedVehicleTypes-trigger"
      error={error}
      hint="Select one or more vehicle types from the dropdown."
    >
      <div ref={containerRef} className="relative">
        <Button
          id="approvedVehicleTypes-trigger"
          type="button"
          variant="secondary"
          className={cn(
            "w-full justify-between border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-left font-medium text-slate-950 hover:bg-white",
            !values.length && "text-slate-400",
          )}
          onClick={() => setOpen((current) => !current)}
        >
          <span className="truncate">{selectedLabels || "Select vehicle types"}</span>
          <span className="ml-3 text-xs text-slate-500">{open ? "Close" : "Open"}</span>
        </Button>
        {open ? (
          <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 rounded-2xl border border-[var(--color-border)] bg-white p-2 shadow-xl">
            <div className="grid gap-1">
              {approvedVehicleTypeOptions.map((option) => {
                const checked = values.includes(option.value);

                return (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-[var(--color-surface-muted)]"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300"
                      checked={checked}
                      onChange={() => onToggle(option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </FormField>
  );
}

function getDriverFormDefaults(defaultValues?: Partial<DriverFormValues>): DefaultValues<DriverFormValues> {
  return {
    name: defaultValues?.name ?? "",
    fatherName: defaultValues?.fatherName ?? "",
    cnic: formatCnic(defaultValues?.cnic),
    phoneNumber: formatPakPhoneNumber(defaultValues?.phoneNumber),
    licenseNumber: defaultValues?.licenseNumber ?? "",
    idCardFrontImage: defaultValues?.idCardFrontImage ?? "",
    idCardBackImage: defaultValues?.idCardBackImage ?? "",
    latestPicture: defaultValues?.latestPicture ?? "",
    gender: defaultValues?.gender,
    relationType: defaultValues?.relationType,
    dateOfBirth: defaultValues?.dateOfBirth ?? "",
    idIssueDate: defaultValues?.idIssueDate ?? "",
    idExpiryDate: defaultValues?.idExpiryDate ?? "",
    currentAddress: defaultValues?.currentAddress ?? "",
    permanentAddress: defaultValues?.permanentAddress ?? "",
    emergencyContactNumber: formatPakPhoneNumber(defaultValues?.emergencyContactNumber),
    emergencyRelation: defaultValues?.emergencyRelation,
    emergencyContactName: defaultValues?.emergencyContactName ?? "",
    licenseFrontImage: defaultValues?.licenseFrontImage ?? "",
    licenseBackImage: defaultValues?.licenseBackImage ?? "",
    height: defaultValues?.height ?? "",
    bloodGroup: defaultValues?.bloodGroup,
    licenseIssueDate: defaultValues?.licenseIssueDate ?? "",
    licenseExpiryDate: defaultValues?.licenseExpiryDate ?? "",
    licensingAuthority: defaultValues?.licensingAuthority ?? "",
    approvedVehicleTypes: defaultValues?.approvedVehicleTypes ?? [],
  };
}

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
    defaultValues: getDriverFormDefaults(defaultValues),
  });

  useEffect(() => {
    form.reset(getDriverFormDefaults(defaultValues));
  }, [defaultValues, form]);

  const watchedName = useWatch({ control: form.control, name: "name" }) ?? "";
  const watchedCnic = useWatch({ control: form.control, name: "cnic" }) ?? "";
  const watchedDateOfBirth = useWatch({ control: form.control, name: "dateOfBirth" }) ?? "";
  const watchedIdCardFrontImage = useWatch({ control: form.control, name: "idCardFrontImage" }) ?? "";
  const watchedIdCardBackImage = useWatch({ control: form.control, name: "idCardBackImage" }) ?? "";
  const watchedLatestPicture = useWatch({ control: form.control, name: "latestPicture" }) ?? "";
  const watchedLicenseFrontImage = useWatch({ control: form.control, name: "licenseFrontImage" }) ?? "";
  const watchedLicenseBackImage = useWatch({ control: form.control, name: "licenseBackImage" }) ?? "";
  const watchedApprovedVehicleTypes = useWatch({ control: form.control, name: "approvedVehicleTypes" }) ?? [];

  function handleVehicleTypeToggle(value: string) {
    const nextValues = watchedApprovedVehicleTypes.includes(value)
      ? watchedApprovedVehicleTypes.filter((item) => item !== value)
      : [...watchedApprovedVehicleTypes, value];

    form.setValue("approvedVehicleTypes", nextValues, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Personal Details</h2>
        </div>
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
          <ImageUploadField
            id="idCardFrontImage"
            label="ID Card Front Image"
            value={watchedIdCardFrontImage}
            error={form.formState.errors.idCardFrontImage?.message}
            onChange={(value) =>
              form.setValue("idCardFrontImage", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <ImageUploadField
            id="idCardBackImage"
            label="ID Card Back Image"
            value={watchedIdCardBackImage}
            error={form.formState.errors.idCardBackImage?.message}
            onChange={(value) =>
              form.setValue("idCardBackImage", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <ImageUploadField
            id="latestPicture"
            label="Latest Picture"
            value={watchedLatestPicture}
            error={form.formState.errors.latestPicture?.message}
            onChange={(value) =>
              form.setValue("latestPicture", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <FormField label="Gender" htmlFor="gender" error={form.formState.errors.gender?.message}>
            <Select id="gender" {...form.register("gender")}>
              <option value="">Select gender</option>
              {genderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
          {/* <FormField label="Relation type" htmlFor="relationType" error={form.formState.errors.relationType?.message}>
            <Select id="relationType" {...form.register("relationType")}>
              <option value="">Select relation type</option>
              {relationTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField> */}
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={form.formState.errors.dateOfBirth?.message}>
            <Input id="dateOfBirth" type="date" {...form.register("dateOfBirth")} />
          </FormField>
          <FormField label="ID issue date" htmlFor="idIssueDate" error={form.formState.errors.idIssueDate?.message}>
            <Input id="idIssueDate" type="date" {...form.register("idIssueDate")} />
          </FormField>
          <FormField label="ID expiry date" htmlFor="idExpiryDate" error={form.formState.errors.idExpiryDate?.message}>
            <Input id="idExpiryDate" type="date" {...form.register("idExpiryDate")} />
          </FormField>
          <FormField
            label="Current address"
            htmlFor="currentAddress"
            error={form.formState.errors.currentAddress?.message}
          >
            <Input id="currentAddress" {...form.register("currentAddress")} />
          </FormField>
          <FormField
            label="Permanent address"
            htmlFor="permanentAddress"
            error={form.formState.errors.permanentAddress?.message}
          >
            <Input id="permanentAddress" {...form.register("permanentAddress")} />
          </FormField>
          <FormField
            label="Emergency contact number"
            htmlFor="emergencyContactNumber"
            error={form.formState.errors.emergencyContactNumber?.message}
          >
            <Input
              id="emergencyContactNumber"
              inputMode="numeric"
              maxLength={11}
              placeholder="03XXXXXXXXX"
              {...form.register("emergencyContactNumber", {
                onChange: (event) => {
                  form.setValue("emergencyContactNumber", formatPakPhoneNumber(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField
            label="Emergency relation"
            htmlFor="emergencyRelation"
            error={form.formState.errors.emergencyRelation?.message}
          >
            <Select id="emergencyRelation" {...form.register("emergencyRelation")}>
              <option value="">Select emergency relation</option>
              {emergencyRelationOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            label="Emergency contact name"
            htmlFor="emergencyContactName"
            error={form.formState.errors.emergencyContactName?.message}
          >
            <Input id="emergencyContactName" {...form.register("emergencyContactName")} />
          </FormField>
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">License Details</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <ImageUploadField
            id="licenseFrontImage"
            label="License Front Image"
            value={watchedLicenseFrontImage}
            error={form.formState.errors.licenseFrontImage?.message}
            onChange={(value) =>
              form.setValue("licenseFrontImage", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <ImageUploadField
            id="licenseBackImage"
            label="License Back Image"
            value={watchedLicenseBackImage}
            error={form.formState.errors.licenseBackImage?.message}
            onChange={(value) =>
              form.setValue("licenseBackImage", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <FormField
            label="License number"
            htmlFor="licenseNumber"
            error={form.formState.errors.licenseNumber?.message}
          >
            <Input id="licenseNumber" {...form.register("licenseNumber")} />
          </FormField>
          <FormField label="Name" htmlFor="licenseNameMirror">
            <Input id="licenseNameMirror" value={watchedName} disabled readOnly />
          </FormField>
          <FormField label="CNIC" htmlFor="licenseCnicMirror">
            <Input id="licenseCnicMirror" value={watchedCnic} disabled readOnly />
          </FormField>
          <FormField label="Date of birth" htmlFor="licenseDateOfBirthMirror">
            <Input id="licenseDateOfBirthMirror" type="date" value={watchedDateOfBirth} disabled readOnly />
          </FormField>
          <FormField label="Height (ft)" htmlFor="height" error={form.formState.errors.height?.message}>
            <Input id="height" {...form.register("height")} />
          </FormField>
          <FormField label="Blood group" htmlFor="bloodGroup" error={form.formState.errors.bloodGroup?.message}>
            <Select id="bloodGroup" {...form.register("bloodGroup")}>
              <option value="">Select blood group</option>
              {bloodGroupOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            label="License issue date"
            htmlFor="licenseIssueDate"
            error={form.formState.errors.licenseIssueDate?.message}
          >
            <Input id="licenseIssueDate" type="date" {...form.register("licenseIssueDate")} />
          </FormField>
          <FormField
            label="License expiry date"
            htmlFor="licenseExpiryDate"
            error={form.formState.errors.licenseExpiryDate?.message}
          >
            <Input id="licenseExpiryDate" type="date" {...form.register("licenseExpiryDate")} />
          </FormField>
          <FormField
            label="Licensing authority"
            htmlFor="licensingAuthority"
            error={form.formState.errors.licensingAuthority?.message}
          >
            <Input id="licensingAuthority" {...form.register("licensingAuthority")} />
          </FormField>
          <ApprovedVehicleTypesField
            values={watchedApprovedVehicleTypes}
            error={form.formState.errors.approvedVehicleTypes?.message}
            onToggle={handleVehicleTypeToggle}
          />
        </div>
      </div>
      <SubmitButton loading={loading}>Save driver</SubmitButton>
    </form>
  );
}
