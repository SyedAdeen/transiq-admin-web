"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";

import { DateInput } from "@/components/forms/date-input";
import { handleEnterKeyAsNextField } from "@/components/forms/form-keyboard";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { driverSchema, type DriverFormValues } from "@/features/drivers/schemas/driver-schema";
import {
  approvedVehicleTypeOptions,
  bloodGroupOptions,
  driverStatusOptions,
  emergencyRelationOptions,
  genderOptions,
  licensingAuthorityOptions,
  pakistanProvinceCityOptions,
} from "@/features/drivers/utils/driver-form-mappers";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { cn } from "@/lib/utils/cn";
import { formatCnic, formatPakPhoneNumber } from "@/lib/utils/format";

const formGridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-3";
const imageGridClassName = "grid gap-4 md:grid-cols-2";
const heightFeetOptions = Array.from({ length: 10 }, (_, index) => String(index + 1));
const heightInchOptions = Array.from({ length: 12 }, (_, index) => String(index));

function parseHeightValue(value?: string) {
  if (!value) {
    return {
      feet: "",
      inches: "",
    };
  }

  const [feet = "", inches = ""] = (value ?? "").split(".");

  return {
    feet: heightFeetOptions.includes(feet) ? feet : "",
    inches: heightInchOptions.includes(String(Number(inches || "0"))) ? String(Number(inches || "0")) : "",
  };
}

function formatHeightValue(feet: string, inches: string) {
  if (!feet) {
    return "";
  }

  return `${feet}.${inches || "0"}`;
}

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

function ImageUploadField({
  id,
  label,
  value,
  error,
  onChange,
  showAvatarPlaceholder,
}: {
  id: keyof DriverFormValues;
  label: string;
  value?: string;
  error?: string;
  onChange: (value: string) => void;
  showAvatarPlaceholder?: boolean;
}) {
  const [isReading, setIsReading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsReading(true);
    setUploadError(null);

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

  const fieldError = error && !value ? "No file chosen" : error;

  return (
    <>
      <FormField label={label} htmlFor={String(id)} error={fieldError ?? uploadError ?? undefined} required>
        <div className={cn(showAvatarPlaceholder ? "flex items-start gap-3.5" : "space-y-3")}>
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
              className={cn("h-9 px-3 py-0", showAvatarPlaceholder ? "shrink-0" : "w-full sm:w-auto")}
              onClick={() => inputRef.current?.click()}
              disabled={isReading}
            >
              {isReading ? "Reading image..." : "Choose image"}
            </Button>
          </div>
          {value ? (
            <span
              role="button"
              tabIndex={0}
              className={cn("block w-fit cursor-zoom-in", showAvatarPlaceholder && "-mt-7 shrink-0")}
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
                src={value}
                alt={label}
                width={showAvatarPlaceholder ? 80 : 192}
                height={showAvatarPlaceholder ? 80 : 128}
                unoptimized
                className={cn(
                  "border border-[var(--color-border)] bg-white",
                  showAvatarPlaceholder
                    ? "h-20 w-20 rounded-full object-cover"
                    : "h-32 w-48 rounded-2xl object-contain p-2",
                )}
              />
            </span>
          ) : showAvatarPlaceholder ? (
            <div className="relative -mt-7 h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
              <div className="absolute left-1/2 top-4 h-7 w-7 -translate-x-1/2 rounded-full bg-slate-300" />
              <div className="absolute left-1/2 top-12 h-10 w-14 -translate-x-1/2 rounded-t-full bg-slate-300" />
            </div>
          ) : null}
        </div>
      </FormField>
      {value && isPreviewOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={() => setIsPreviewOpen(false)}
        >
          <div className="max-h-full max-w-5xl rounded-2xl bg-white p-3" onClick={(event) => event.stopPropagation()}>
            <Image
              src={value}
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

function ApprovedVehicleTypesField({
  values,
  error,
  onToggle,
}: {
  values: DriverFormValues["approvedVehicleTypes"];
  error?: string;
  onToggle: (value: DriverFormValues["approvedVehicleTypes"][number]) => void;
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
      required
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

function HeightField({
  value,
  error,
  onChange,
}: {
  value?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const { feet, inches } = parseHeightValue(value);

  function handleFeetChange(nextFeet: string) {
    onChange(formatHeightValue(nextFeet, inches));
  }

  function handleInchesChange(nextInches: string) {
    onChange(formatHeightValue(feet, nextInches));
  }

  return (
    <FormField label="Height" htmlFor="heightFeet" error={error} required>
      <div className="grid grid-cols-2 gap-3">
        <DownwardSelect
          id="heightFeet"
          placeholder="Ft"
          value={feet}
          options={heightFeetOptions.map((option) => ({ value: option, label: `${option} ft` }))}
          onChange={handleFeetChange}
        />
        <DownwardSelect
          id="heightInches"
          placeholder="Inches"
          value={inches}
          options={heightInchOptions.map((option) => ({ value: option, label: `${option} in` }))}
          onChange={handleInchesChange}
          disabled={!feet}
        />
      </div>
    </FormField>
  );
}

function DownwardSelect({
  id,
  value,
  placeholder,
  options,
  disabled,
  onChange,
}: {
  id: string;
  value: string;
  placeholder: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedLabel = options.find((option) => option.value === value)?.label;

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        className={cn(
          "flex w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-left text-sm text-slate-950 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10",
          !selectedLabel && "text-slate-400",
          disabled && "cursor-not-allowed opacity-60",
        )}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selectedLabel || placeholder}</span>
        <span className="text-xs text-slate-500">v</span>
      </button>
      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.25rem)] z-30 max-h-60 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-white p-1 shadow-xl">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={cn(
                "block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-[var(--color-surface-muted)]",
                option.value === value && "bg-[var(--color-surface-muted)] text-slate-950",
              )}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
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
    dateOfBirth: defaultValues?.dateOfBirth ?? "",
    idIssueDate: defaultValues?.idIssueDate ?? "",
    idExpiryDate: defaultValues?.idExpiryDate ?? "",
    currentAddress: defaultValues?.currentAddress ?? "",
    permanentAddress: defaultValues?.permanentAddress ?? "",
    city: defaultValues?.city ?? "",
    province: defaultValues?.province ?? "",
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
    companyCode: defaultValues?.companyCode ?? "",
    employeeCode: defaultValues?.employeeCode ?? "",
    status: defaultValues?.status ?? "active",
    remarks: defaultValues?.remarks ?? "",
  };
}

export function DriverForm({
  defaultValues,
  onSubmit,
  loading,
  requestSection,
  submitLabel = "Save driver",
  submitDisabled,
}: {
  defaultValues?: Partial<DriverFormValues>;
  onSubmit: (values: DriverFormValues) => Promise<void>;
  loading?: boolean;
  requestSection?: React.ReactNode;
  submitLabel?: string;
  submitDisabled?: boolean;
}) {
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema),
    defaultValues: getDriverFormDefaults(defaultValues),
  });
  useClearFieldErrorsOnChange(form);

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
  const watchedHeight = useWatch({ control: form.control, name: "height" }) ?? "";
  const watchedLicensingAuthority = useWatch({ control: form.control, name: "licensingAuthority" }) ?? "";
  const watchedProvince = useWatch({ control: form.control, name: "province" }) ?? "";
  const watchedStatus = useWatch({ control: form.control, name: "status" }) ?? "active";
  const watchedApprovedVehicleTypes = useWatch({ control: form.control, name: "approvedVehicleTypes" }) ?? [];
  const cityOptions = pakistanProvinceCityOptions.find((option) => option.province === watchedProvince)?.cities ?? [];
  const showRemarks = watchedStatus === "terminated" || watchedStatus === "suspended";

  function handleVehicleTypeToggle(value: DriverFormValues["approvedVehicleTypes"][number]) {
    const nextValues = watchedApprovedVehicleTypes.includes(value)
      ? watchedApprovedVehicleTypes.filter((item) => item !== value)
      : [...watchedApprovedVehicleTypes, value];

    form.setValue("approvedVehicleTypes", nextValues, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function handleProvinceChange(value: string) {
    form.setValue("province", value, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("city", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <form className="space-y-4" onKeyDown={handleEnterKeyAsNextField} onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Personal Details</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Name" htmlFor="name" error={form.formState.errors.name?.message} required>
            <Input id="name" {...form.register("name")} />
          </FormField>
          <FormField label="Father name" htmlFor="fatherName" error={form.formState.errors.fatherName?.message} required>
            <Input id="fatherName" {...form.register("fatherName")} />
          </FormField>
          <ImageUploadField
            id="latestPicture"
            label="Latest Picture"
            value={watchedLatestPicture}
            error={form.formState.errors.latestPicture?.message}
            showAvatarPlaceholder
            onChange={(value) =>
              form.setValue("latestPicture", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <FormField
            label="CNIC"
            htmlFor="cnic"
            error={form.formState.errors.cnic?.message}
            hint="Use 12345-1234567-1 format"
            required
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
            required
          >
            <Input
              id="phoneNumber"
              inputMode="numeric"
              maxLength={12}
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
          <FormField label="Status" htmlFor="status" error={form.formState.errors.status?.message}>
            <Select id="status" {...form.register("status")}>
              {driverStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
          {showRemarks ? (
            <FormField label="Remarks" htmlFor="remarks" error={form.formState.errors.remarks?.message} required>
              <Input id="remarks" {...form.register("remarks")} />
            </FormField>
          ) : null}
          <div className={cn("md:col-span-2 lg:col-span-3", imageGridClassName)}>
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
          </div>
          <FormField label="Gender" htmlFor="gender" error={form.formState.errors.gender?.message} required>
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
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={form.formState.errors.dateOfBirth?.message} required>
            <DateInput id="dateOfBirth" type="date" {...form.register("dateOfBirth")} />
          </FormField>
          <FormField label="ID issue date" htmlFor="idIssueDate" error={form.formState.errors.idIssueDate?.message} required>
            <DateInput id="idIssueDate" type="date" {...form.register("idIssueDate")} />
          </FormField>
          <FormField label="ID expiry date" htmlFor="idExpiryDate" error={form.formState.errors.idExpiryDate?.message} required>
            <DateInput id="idExpiryDate" type="date" {...form.register("idExpiryDate")} />
          </FormField>
          <FormField label="Province" htmlFor="province" error={form.formState.errors.province?.message} required>
            <Select
              id="province"
              value={watchedProvince}
              {...form.register("province", {
                onChange: (event) => handleProvinceChange(event.target.value),
              })}
            >
              <option value="">Select province</option>
              {pakistanProvinceCityOptions.map((option) => (
                <option key={option.province} value={option.province}>
                  {option.province}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="City" htmlFor="city" error={form.formState.errors.city?.message} required>
            <Select id="city" {...form.register("city")} disabled={!watchedProvince}>
              <option value="">Select city</option>
              {cityOptions.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            label="Current address"
            htmlFor="currentAddress"
            error={form.formState.errors.currentAddress?.message}
            required
          >
            <Input id="currentAddress" {...form.register("currentAddress")} />
          </FormField>
          <FormField
            label="Permanent address"
            htmlFor="permanentAddress"
            error={form.formState.errors.permanentAddress?.message}
            required
          >
            <Input id="permanentAddress" {...form.register("permanentAddress")} />
          </FormField>
          <FormField
            label="Emergency contact number"
            htmlFor="emergencyContactNumber"
            error={form.formState.errors.emergencyContactNumber?.message}
            required
          >
            <Input
              id="emergencyContactNumber"
              inputMode="numeric"
              maxLength={12}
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
            required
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
            required
          >
            <Input id="emergencyContactName" {...form.register("emergencyContactName")} />
          </FormField>
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">License Details</h2>
        </div>
        <div className={formGridClassName}>
          <div className={cn("md:col-span-2 lg:col-span-3", imageGridClassName)}>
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
          </div>
          <FormField
            label="License number"
            htmlFor="licenseNumber"
            error={form.formState.errors.licenseNumber?.message}
            required
          >
            <Input id="licenseNumber" {...form.register("licenseNumber")} />
          </FormField>
          <FormField label="Company code" htmlFor="companyCode" error={form.formState.errors.companyCode?.message}>
            <Input id="companyCode" {...form.register("companyCode")} />
          </FormField>
          <FormField label="Employee code" htmlFor="employeeCode" error={form.formState.errors.employeeCode?.message}>
            <Input id="employeeCode" {...form.register("employeeCode")} />
          </FormField>
          <FormField label="Name" htmlFor="licenseNameMirror">
            <Input id="licenseNameMirror" value={watchedName} disabled readOnly />
          </FormField>
          <FormField label="CNIC" htmlFor="licenseCnicMirror">
            <Input id="licenseCnicMirror" value={watchedCnic} readOnly />
          </FormField>
          <FormField label="Date of birth" htmlFor="licenseDateOfBirthMirror">
            <DateInput id="licenseDateOfBirthMirror" type="date" value={watchedDateOfBirth} readOnly />
          </FormField>
          <input type="hidden" {...form.register("height")} />
          <HeightField
            value={watchedHeight}
            error={form.formState.errors.height?.message}
            onChange={(value) =>
              form.setValue("height", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          <FormField label="Blood group" htmlFor="bloodGroup" error={form.formState.errors.bloodGroup?.message} required>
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
            required
          >
            <DateInput id="licenseIssueDate" type="date" {...form.register("licenseIssueDate")} />
          </FormField>
          <FormField
            label="License expiry date"
            htmlFor="licenseExpiryDate"
            error={form.formState.errors.licenseExpiryDate?.message}
            required
          >
            <DateInput id="licenseExpiryDate" type="date" {...form.register("licenseExpiryDate")} />
          </FormField>
          <FormField
            label="Licensing authority"
            htmlFor="licensingAuthority"
            error={form.formState.errors.licensingAuthority?.message}
            required
          >
            <input type="hidden" {...form.register("licensingAuthority")} />
            <DownwardSelect
              id="licensingAuthority"
              placeholder="Select licensing authority"
              value={watchedLicensingAuthority}
              options={licensingAuthorityOptions.map((option) => ({ value: option, label: option }))}
              onChange={(value) =>
                form.setValue("licensingAuthority", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </FormField>
          <ApprovedVehicleTypesField
            values={watchedApprovedVehicleTypes}
            error={form.formState.errors.approvedVehicleTypes?.message}
            onToggle={handleVehicleTypeToggle}
          />
        </div>
      </div>
      {requestSection}
      <SubmitButton loading={loading} disabled={submitDisabled}>{submitLabel}</SubmitButton>
    </form>
  );
}
