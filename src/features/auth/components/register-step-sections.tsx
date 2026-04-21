"use client";

import type { UseFormReturn } from "react-hook-form";

import { SearchableSelect } from "@/components/forms/searchable-select";
import { FormField } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PasswordInput } from "@/features/auth/components/password-input";
import {
  BUSINESS_TYPE_OPTIONS,
  type ProvinceValue,
  PROVINCE_OPTIONS,
} from "@/features/auth/constants/register-options";
import type { RegisterFormValues } from "@/features/auth/schemas/auth-schemas";
import { formatCnic } from "@/lib/utils/format";

function formatRegisterPhoneNumber(value?: string | null) {
  const trimmedValue = (value ?? "").trim();

  if (!trimmedValue) {
    return "";
  }

  if (trimmedValue.startsWith("+")) {
    const digits = trimmedValue.replace(/\D/g, "");

    if (digits.startsWith("92")) {
      return `+92${digits.slice(2, 12)}`;
    }

    return `+${digits.slice(0, 12)}`;
  }

  const digits = trimmedValue.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  if (digits.startsWith("92")) {
    return `+92${digits.slice(2, 12)}`;
  }

  if (digits === "0") {
    return digits;
  }

  if (digits === "3") {
    return "03";
  }

  if (digits.startsWith("03")) {
    return digits.slice(0, 11);
  }

  if (digits.startsWith("3")) {
    return `0${digits}`.slice(0, 11);
  }

  if (digits.startsWith("0")) {
    return `03${digits.slice(1)}`.slice(0, 11);
  }

  return `03${digits}`.slice(0, 11);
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
    </div>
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
        hint="Use +92XXXXXXXXXX or 03XXXXXXXXX"
      >
        <Input
          id="phoneNumber"
          inputMode="tel"
          maxLength={13}
          placeholder="+923001234567"
          {...form.register("phoneNumber", {
            onChange: (event) => {
              form.setValue("phoneNumber", formatRegisterPhoneNumber(event.target.value), {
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
