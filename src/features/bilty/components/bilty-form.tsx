"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDriversQuery } from "@/features/drivers/hooks";
import { useVehiclesQuery } from "@/features/vehicles/hooks";
import { biltySchema, type BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import {
  biltyCurrencyOptions,
  biltyFactorOptions,
  formatBulletList,
  getBiltyCompanyName,
  getBiltyFormDefaults,
  keepDigitsOnly,
} from "@/features/bilty/utils/bilty-form";
import { cn } from "@/lib/utils/cn";
import { formatPakPhoneNumber } from "@/lib/utils/format";

export function BiltyForm({
  defaultValues,
  onSubmit,
  loading,
  submitLabel = "Create bilty",
}: {
  defaultValues?: Partial<BiltyFormValues>;
  onSubmit: (values: BiltyFormValues) => Promise<void>;
  loading?: boolean;
  submitLabel?: string;
}) {
  const driversQuery = useDriversQuery();
  const vehiclesQuery = useVehiclesQuery();
  const form = useForm<BiltyFormValues>({
    resolver: zodResolver(biltySchema),
    defaultValues: getBiltyFormDefaults(defaultValues),
  });
  const watchedDriverId = useWatch({ control: form.control, name: "driverId" });
  const watchedVehicleId = useWatch({ control: form.control, name: "vehicleId" });
  const watchedFactor = useWatch({ control: form.control, name: "factor" });
  const selectedDriver = (driversQuery.data ?? []).find((driver) => driver.id === watchedDriverId);
  const selectedVehicle = (vehiclesQuery.data ?? []).find((vehicle) => vehicle.id === watchedVehicleId);
  const companyName = getBiltyCompanyName();

  useEffect(() => {
    form.reset(getBiltyFormDefaults(defaultValues));
  }, [defaultValues, form]);

  function setNumericValue(field: keyof Pick<
    BiltyFormValues,
    "serialNumber" | "quantity" | "weightTotal" | "totalFare" | "advanceReceived" | "balanceReceivable"
  >, value: string) {
    form.setValue(field, keepDigitsOnly(value), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Header</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="Company Name" htmlFor="companyName">
            <Input id="companyName" value={companyName} disabled readOnly />
          </FormField>
          <FormField label="Date" htmlFor="date" error={form.formState.errors.date?.message}>
            <Input id="date" type="date" {...form.register("date")} />
          </FormField>
          <FormField label="Bilty Number" htmlFor="biltyNumber" error={form.formState.errors.biltyNumber?.message}>
            <Input id="biltyNumber" placeholder="EB-2026-0001" {...form.register("biltyNumber")} />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Transport Info</h2>
        </div>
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
          <FormField label="Vehicle Number" htmlFor="vehicleNumberMirror">
            <Input id="vehicleNumberMirror" value={selectedVehicle?.vehicleNumber ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver Name" htmlFor="driverNameMirror">
            <Input id="driverNameMirror" value={selectedDriver?.name ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver Mobile" htmlFor="driverPhoneMirror">
            <Input id="driverPhoneMirror" value={selectedDriver?.phoneNumber ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver License" htmlFor="driverLicenseMirror">
            <Input id="driverLicenseMirror" value={selectedDriver?.licenseNumber ?? ""} disabled readOnly />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Route</h2>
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
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Sender / Receiver</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Sender Name" htmlFor="senderName" error={form.formState.errors.senderName?.message}>
            <Input id="senderName" {...form.register("senderName")} />
          </FormField>
          <FormField
            label="Sender Phone Number"
            htmlFor="senderPhoneNumber"
            error={form.formState.errors.senderPhoneNumber?.message}
            hint="Must start with 03 and contain 11 digits"
          >
            <Input
              id="senderPhoneNumber"
              inputMode="numeric"
              maxLength={11}
              placeholder="03XXXXXXXXX"
              {...form.register("senderPhoneNumber", {
                onChange: (event) => {
                  form.setValue("senderPhoneNumber", formatPakPhoneNumber(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Receiver Name" htmlFor="receiverName" error={form.formState.errors.receiverName?.message}>
            <Input id="receiverName" {...form.register("receiverName")} />
          </FormField>
          <FormField
            label="Receiver Phone Number"
            htmlFor="receiverPhoneNumber"
            error={form.formState.errors.receiverPhoneNumber?.message}
            hint="Must start with 03 and contain 11 digits"
          >
            <Input
              id="receiverPhoneNumber"
              inputMode="numeric"
              maxLength={11}
              placeholder="03XXXXXXXXX"
              {...form.register("receiverPhoneNumber", {
                onChange: (event) => {
                  form.setValue("receiverPhoneNumber", formatPakPhoneNumber(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Goods Details</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Serial Number" htmlFor="serialNumber" error={form.formState.errors.serialNumber?.message}>
            <Input
              id="serialNumber"
              inputMode="numeric"
              {...form.register("serialNumber", {
                onChange: (event) => setNumericValue("serialNumber", event.target.value),
              })}
            />
          </FormField>
          <FormField
            label="Particular"
            htmlFor="particular"
            error={form.formState.errors.particular?.message}
            hint="Add description lines and each line will be formatted as a bullet automatically."
          >
            <textarea
              id="particular"
              rows={4}
              className={cn(
                "w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10",
                "resize-y",
              )}
              {...form.register("particular", {
                onChange: (event) => {
                  form.setValue("particular", formatBulletList(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <div className="grid gap-4 md:col-span-2 md:grid-cols-3">
            <FormField label="Quantity" htmlFor="quantity" error={form.formState.errors.quantity?.message}>
              <Input
                id="quantity"
                inputMode="numeric"
                {...form.register("quantity", {
                  onChange: (event) => setNumericValue("quantity", event.target.value),
                })}
              />
            </FormField>
            <FormField label="Factor" htmlFor="factor" error={form.formState.errors.factor?.message}>
              <Select id="factor" {...form.register("factor")}>
                <option value="">Select factor</option>
                {biltyFactorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label={watchedFactor ? `Weight Total (${watchedFactor})` : "Weight Total"}
              htmlFor="weightTotal"
              error={form.formState.errors.weightTotal?.message}
              hint={watchedFactor ? `Weight is shown in ${watchedFactor} for UI only.` : undefined}
            >
              <Input
                id="weightTotal"
                inputMode="numeric"
                {...form.register("weightTotal", {
                  onChange: (event) => setNumericValue("weightTotal", event.target.value),
                })}
              />
            </FormField>
          </div>
          <FormField label="Total Fare" htmlFor="totalFare" error={form.formState.errors.totalFare?.message}>
            <Input
              id="totalFare"
              inputMode="numeric"
              {...form.register("totalFare", {
                onChange: (event) => setNumericValue("totalFare", event.target.value),
              })}
            />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Financial</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="Currency" htmlFor="currency" error={form.formState.errors.currency?.message}>
            <Select id="currency" {...form.register("currency")}>
              {biltyCurrencyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            label="Advance Received"
            htmlFor="advanceReceived"
            error={form.formState.errors.advanceReceived?.message}
          >
            <Input
              id="advanceReceived"
              inputMode="numeric"
              {...form.register("advanceReceived", {
                onChange: (event) => setNumericValue("advanceReceived", event.target.value),
              })}
            />
          </FormField>
          <FormField
            label="Balance Receivable"
            htmlFor="balanceReceivable"
            error={form.formState.errors.balanceReceivable?.message}
          >
            <Input
              id="balanceReceivable"
              inputMode="numeric"
              {...form.register("balanceReceivable", {
                onChange: (event) => setNumericValue("balanceReceivable", event.target.value),
              })}
            />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Timeline</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Issue Date & Time"
            htmlFor="issueDateTime"
            error={form.formState.errors.issueDateTime?.message}
          >
            <Input id="issueDateTime" type="datetime-local" {...form.register("issueDateTime")} />
          </FormField>
          <FormField label="Issued By" htmlFor="issuedBy" error={form.formState.errors.issuedBy?.message}>
            <Input id="issuedBy" {...form.register("issuedBy")} />
          </FormField>
          <FormField
            label="Departure Date & Time"
            htmlFor="departureDateTime"
            error={form.formState.errors.departureDateTime?.message}
          >
            <Input id="departureDateTime" type="datetime-local" {...form.register("departureDateTime")} />
          </FormField>
          <FormField
            label="Arrival Date & Time"
            htmlFor="arrivalDateTime"
            error={form.formState.errors.arrivalDateTime?.message}
          >
            <Input id="arrivalDateTime" type="datetime-local" {...form.register("arrivalDateTime")} />
          </FormField>
        </div>
      </div>

      <SubmitButton loading={loading}>{submitLabel}</SubmitButton>
    </form>
  );
}
