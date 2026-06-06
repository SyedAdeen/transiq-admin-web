"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";

import { SearchableSelect } from "@/components/forms/searchable-select";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PasswordInput } from "@/features/auth/components/password-input";
import {
  BUSINESS_TYPE_OPTIONS,
  type ProvinceValue,
  PROVINCE_OPTIONS,
} from "@/features/auth/constants/register-options";
import type { RegisterFormValues } from "@/features/auth/schemas/auth-schemas";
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

export function AccountInfoForm({ form }: { form: UseFormReturn<RegisterFormValues> }) {
  return (
    <div className="grid gap-4">
      <FormField label="Email" htmlFor="email" error={form.formState.errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" placeholder="name@company.com" {...form.register("email")} />
      </FormField>
      <FormField label="Password" htmlFor="password" error={form.formState.errors.password?.message}>
        <PasswordInput id="password" autoComplete="new-password" {...form.register("password")} />
      </FormField>
      <FormField
        label="Confirm password"
        htmlFor="confirmPassword"
        error={form.formState.errors.confirmPassword?.message}
      >
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          {...form.register("confirmPassword")}
        />
      </FormField>
    </div>
  );
}

export function BusinessInfoForm({ form }: { form: UseFormReturn<RegisterFormValues> }) {
  const logo = form.watch("logo") ?? "";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField label="Business name" htmlFor="businessName" error={form.formState.errors.businessName?.message}>
        <Input id="businessName" {...form.register("businessName")} />
      </FormField>
      <FormField label="NTN" htmlFor="ntn" error={form.formState.errors.ntn?.message} hint="Digits only">
        <Input id="ntn" maxLength={13} inputMode="numeric" placeholder="1234567" {...form.register("ntn")} />
      </FormField>
      <FormField label="STRN" htmlFor="strn" error={form.formState.errors.strn?.message} hint="Optional">
        <Input id="strn" inputMode="numeric" placeholder="Optional" {...form.register("strn")} />
      </FormField>
      <FormField label="Business type" htmlFor="businessType" error={form.formState.errors.businessType?.message}>
        <Select id="businessType" {...form.register("businessType")}>
          <option value="">Select business type</option>
          {BUSINESS_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FormField>
      <LogoUploadField
        value={logo}
        error={form.formState.errors.logo?.message}
        onChange={(value) =>
          form.setValue("logo", value, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      />
    </div>
  );
}

function LogoUploadField({
  value,
  error,
  onChange,
}: {
  value?: string;
  error?: string;
  onChange: (value: string) => void;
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

  return (
    <>
      <FormField label="Logo" htmlFor="logo" error={error ?? uploadError ?? undefined} hint="Optional">
        <div className="flex items-start gap-3.5">
          <input ref={inputRef} id="logo" type="file" accept="image/*" onChange={handleFileChange} disabled={isReading} className="sr-only" />
          <Button
            type="button"
            variant="secondary"
            className="h-9 shrink-0 px-3 py-0"
            onClick={() => inputRef.current?.click()}
            disabled={isReading}
          >
            {isReading ? "Reading image..." : "Upload logo"}
          </Button>
          {value ? (
            <span
              role="button"
              tabIndex={0}
              className="-mt-7 block w-fit shrink-0 cursor-zoom-in"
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
                alt="Logo"
                width={80}
                height={80}
                unoptimized
                className="h-20 w-20 rounded-full border border-[var(--color-border)] bg-white object-contain p-2"
              />
            </span>
          ) : (
            <div className="relative -mt-7 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-lg font-semibold text-slate-400">
              L
            </div>
          )}
        </div>
      </FormField>
      {value && isPreviewOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Logo preview"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div className="max-h-full max-w-5xl rounded-2xl bg-white p-3" onClick={(event) => event.stopPropagation()}>
            <Image src={value} alt="Logo" width={720} height={720} unoptimized className="max-h-[80vh] w-auto max-w-full object-contain" />
          </div>
        </div>
      ) : null}
    </>
  );
}

export function OwnerDetailsForm({ form }: { form: UseFormReturn<RegisterFormValues> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField label="Full name" htmlFor="fullName" error={form.formState.errors.fullName?.message}>
        <Input id="fullName" {...form.register("fullName")} />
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
        hint="Use 03XX XXXXXXX format"
      >
        <Input
          id="phoneNumber"
          inputMode="tel"
          maxLength={13}
          placeholder="0300 1234567"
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
  );
}

export function AddressForm({
  form,
  cityOptions,
}: {
  form: UseFormReturn<RegisterFormValues>;
  cityOptions: readonly { value: string; label: string }[];
}) {
  const province = form.watch("province") as ProvinceValue | "";

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Province" htmlFor="province" error={form.formState.errors.province?.message}>
          <SearchableSelect
            id="province"
            value={form.watch("province")}
            onChange={(value) => {
              form.setValue("province", value, { shouldValidate: true, shouldDirty: true });
            }}
            options={PROVINCE_OPTIONS}
            placeholder="Select province"
            searchPlaceholder="Search province"
            emptyMessage="No province found."
          />
        </FormField>
        <FormField label="City" htmlFor="city" error={form.formState.errors.city?.message}>
          <SearchableSelect
            id="city"
            value={form.watch("city")}
            onChange={(value) => {
              form.setValue("city", value, { shouldValidate: true, shouldDirty: true });
            }}
            options={cityOptions}
            placeholder={province ? "Select city" : "Select province first"}
            searchPlaceholder="Search city"
            emptyMessage={province ? "No city found." : "Select a province to continue."}
            disabled={!province}
          />
        </FormField>
      </div>
      <FormField label="Address" htmlFor="address" error={form.formState.errors.address?.message}>
        <Input id="address" placeholder="Office / warehouse address" {...form.register("address")} />
      </FormField>
    </div>
  );
}
