"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";

import { DateInput } from "@/components/forms/date-input";
import { handleEnterKeyAsNextField } from "@/components/forms/form-keyboard";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDriversQuery } from "@/features/drivers/hooks";
import { useVehiclesQuery } from "@/features/vehicles/hooks";
import { useTransportDetailsOptionsQuery } from "@/features/bilty/hooks";
import { biltySchema, type BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import {
  biltyCurrencyOptions,
  biltyFactorOptions,
  formatBulletList,
  getBiltyCompanyName,
  getBiltyFormDefaults,
  keepDigitsOnly,
  keepNumericInput,
  normalizeTransportType,
  transportDetailFieldNames,
  type NormalizedTransportType,
} from "@/features/bilty/utils/bilty-form";
import { cn } from "@/lib/utils/cn";
import { formatPakPhoneNumber } from "@/lib/utils/format";

const formGridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-3";

export function BiltyForm({
  defaultValues,
  onSubmit,
  loading,
  submitLabel = "Create bilty",
}: {
  defaultValues?: Partial<BiltyFormValues>;
  onSubmit: (values: BiltyFormValues, transportType?: NormalizedTransportType) => Promise<void>;
  loading?: boolean;
  submitLabel?: string;
}) {
  const driversQuery = useDriversQuery();
  const vehiclesQuery = useVehiclesQuery();
  const transportOptionsQuery = useTransportDetailsOptionsQuery();
  const previousTransportTypeRef = useRef<NormalizedTransportType | undefined>(undefined);
  const form = useForm<BiltyFormValues>({
    resolver: zodResolver(biltySchema),
    defaultValues: getBiltyFormDefaults(defaultValues),
  });
  const watchedDriverId = useWatch({ control: form.control, name: "driverId" });
  const watchedVehicleId = useWatch({ control: form.control, name: "vehicleId" });
  const watchedFactor = useWatch({ control: form.control, name: "factor" });
  const selectedDriver = (driversQuery.data ?? []).find((driver) => driver.id === watchedDriverId);
  const selectedVehicle = (vehiclesQuery.data ?? []).find((vehicle) => vehicle.id === watchedVehicleId);
  const selectedTransportType = normalizeTransportType(selectedVehicle?.type);
  const companyName = getBiltyCompanyName();
  const transportOptions = transportOptionsQuery.data;

  useEffect(() => {
    form.reset(getBiltyFormDefaults(defaultValues));
  }, [defaultValues, form]);

  useEffect(() => {
    const previousTransportType = previousTransportTypeRef.current;

    if (previousTransportType && previousTransportType !== selectedTransportType) {
      transportDetailFieldNames.forEach((field) => {
        form.setValue(field, field === "truckIsCovered" || field === "pickupVanIsCovered" ? false : "", {
          shouldDirty: true,
          shouldValidate: true,
        });
      });
    }

    previousTransportTypeRef.current = selectedTransportType;
  }, [form, selectedTransportType]);

  function setNumericValue(field: keyof Pick<
    BiltyFormValues,
    "serialNumber" | "quantity" | "weightTotal" | "totalFare" | "advanceReceived" | "balanceReceivable"
  >, value: string) {
    form.setValue(field, keepDigitsOnly(value), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function setTransportNumericValue(field: keyof Pick<
    BiltyFormValues,
    | "containerTareWeight"
    | "containerMaxGrossWeight"
    | "containerPayload"
    | "containerCubicCapacity"
    | "tankCapacityLiters"
    | "compartmentsCount"
    | "axleCount"
    | "trailerLength"
    | "trailerTareWeight"
    | "trailerMaxGrossWeight"
    | "payloadCapacity"
    | "loadCapacity"
    | "bodyLength"
    | "bodyWidth"
    | "bodyHeight"
    | "pickupVanLoadCapacity"
    | "cargoLength"
    | "cargoWidth"
    | "cargoHeight"
  >, value: string) {
    form.setValue(field, keepNumericInput(value), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  const submitForm = form.handleSubmit((values) => onSubmit(values, selectedTransportType));

  return (
    <form className="space-y-4" onKeyDown={handleEnterKeyAsNextField} onSubmit={submitForm}>
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Header</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Company Name" htmlFor="companyName">
            <Input id="companyName" value={companyName} disabled readOnly />
          </FormField>
          <FormField label="Date" htmlFor="date" error={form.formState.errors.date?.message} required>
            <DateInput id="date" type="date" {...form.register("date")} />
          </FormField>
          <FormField label="Bilty Number" htmlFor="biltyNumber" error={form.formState.errors.biltyNumber?.message} required>
            <Input id="biltyNumber" placeholder="EB-2026-0001" {...form.register("biltyNumber")} />
          </FormField>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Transport Info</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Vehicle" htmlFor="vehicleId" error={form.formState.errors.vehicleId?.message} required>
            <Select id="vehicleId" {...form.register("vehicleId")} disabled={vehiclesQuery.isLoading}>
              <option value="">Select vehicle</option>
              {(vehiclesQuery.data ?? []).map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.vehicleNumber}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Driver" htmlFor="driverId" error={form.formState.errors.driverId?.message} required>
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
          <FormField label="Vehicle Type" htmlFor="vehicleTypeMirror">
            <Input id="vehicleTypeMirror" value={selectedVehicle?.type ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver Name" htmlFor="driverNameMirror">
            <Input id="driverNameMirror" value={selectedDriver?.name ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver Mobile" htmlFor="driverPhoneMirror">
            <Input id="driverPhoneMirror" value={formatPakPhoneNumber(selectedDriver?.phoneNumber)} disabled readOnly />
          </FormField>
          <FormField label="Driver License" htmlFor="driverLicenseMirror">
            <Input id="driverLicenseMirror" value={selectedDriver?.licenseNumber ?? ""} disabled readOnly />
          </FormField>
        </div>
      </div>

      {selectedTransportType ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Transport Details</h2>
          </div>
          {transportOptionsQuery.isError ? (
            <p className="text-sm text-amber-700">Unable to load transport detail options.</p>
          ) : null}
          {selectedTransportType === "container" ? (
            <div className={formGridClassName}>
              <FormField label="Container Type" htmlFor="containerTypeId" error={form.formState.errors.containerTypeId?.message}>
                <Select id="containerTypeId" {...form.register("containerTypeId")} disabled={transportOptionsQuery.isLoading}>
                  <option value="">Select container type</option>
                  {(transportOptions?.containerTypes ?? []).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Container Number" htmlFor="containerNumber" error={form.formState.errors.containerNumber?.message}>
                <Input id="containerNumber" maxLength={11} placeholder="MSKU1234567" {...form.register("containerNumber")} />
              </FormField>
              <FormField label="ISO Code" htmlFor="isoCode" error={form.formState.errors.isoCode?.message}>
                <Input id="isoCode" maxLength={4} placeholder="22G1" {...form.register("isoCode")} />
              </FormField>
              <FormField label="Seal Number" htmlFor="containerSealNumber" error={form.formState.errors.containerSealNumber?.message}>
                <Input id="containerSealNumber" {...form.register("containerSealNumber")} />
              </FormField>
              <TransportNumberField
                id="containerTareWeight"
                label="Tare Weight (kg)"
                error={form.formState.errors.containerTareWeight?.message}
                register={form.register("containerTareWeight", {
                  onChange: (event) => setTransportNumericValue("containerTareWeight", event.target.value),
                })}
              />
              <TransportNumberField
                id="containerMaxGrossWeight"
                label="Max Gross Weight (kg)"
                error={form.formState.errors.containerMaxGrossWeight?.message}
                register={form.register("containerMaxGrossWeight", {
                  onChange: (event) => setTransportNumericValue("containerMaxGrossWeight", event.target.value),
                })}
              />
              <TransportNumberField
                id="containerPayload"
                label="Payload (kg)"
                error={form.formState.errors.containerPayload?.message}
                register={form.register("containerPayload", {
                  onChange: (event) => setTransportNumericValue("containerPayload", event.target.value),
                })}
              />
              <TransportNumberField
                id="containerCubicCapacity"
                label="Cubic Capacity"
                error={form.formState.errors.containerCubicCapacity?.message}
                register={form.register("containerCubicCapacity", {
                  onChange: (event) => setTransportNumericValue("containerCubicCapacity", event.target.value),
                })}
              />
            </div>
          ) : null}
          {selectedTransportType === "tanker" ? (
            <div className={formGridClassName}>
              <FormField label="Tanker Type" htmlFor="tankerTypeId" error={form.formState.errors.tankerTypeId?.message}>
                <Select id="tankerTypeId" {...form.register("tankerTypeId")} disabled={transportOptionsQuery.isLoading}>
                  <option value="">Select tanker type</option>
                  {(transportOptions?.tankerTypes ?? []).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <TransportNumberField
                id="tankCapacityLiters"
                label="Tank Capacity Liters"
                error={form.formState.errors.tankCapacityLiters?.message}
                register={form.register("tankCapacityLiters", {
                  onChange: (event) => setTransportNumericValue("tankCapacityLiters", event.target.value),
                })}
              />
              <TransportNumberField
                id="compartmentsCount"
                label="Compartments Count"
                error={form.formState.errors.compartmentsCount?.message}
                register={form.register("compartmentsCount", {
                  onChange: (event) => setTransportNumericValue("compartmentsCount", event.target.value),
                })}
              />
              <FormField label="Material Type" htmlFor="materialType" error={form.formState.errors.materialType?.message}>
                <Input id="materialType" {...form.register("materialType")} />
              </FormField>
              <FormField label="Seal Number" htmlFor="tankerSealNumber" error={form.formState.errors.tankerSealNumber?.message}>
                <Input id="tankerSealNumber" {...form.register("tankerSealNumber")} />
              </FormField>
              <FormField
                label="Calibration Certificate Number"
                htmlFor="calibrationCertificateNumber"
                error={form.formState.errors.calibrationCertificateNumber?.message}
              >
                <Input id="calibrationCertificateNumber" {...form.register("calibrationCertificateNumber")} />
              </FormField>
              <FormField
                label="Pressure Test Certificate Number"
                htmlFor="pressureTestCertificateNumber"
                error={form.formState.errors.pressureTestCertificateNumber?.message}
              >
                <Input id="pressureTestCertificateNumber" {...form.register("pressureTestCertificateNumber")} />
              </FormField>
              <FormField
                label="Hazardous Goods Permit Number"
                htmlFor="hazardousGoodsPermitNumber"
                error={form.formState.errors.hazardousGoodsPermitNumber?.message}
              >
                <Input id="hazardousGoodsPermitNumber" {...form.register("hazardousGoodsPermitNumber")} />
              </FormField>
              <FormField
                label="Calibration Expiry Date"
                htmlFor="calibrationExpiryDate"
                error={form.formState.errors.calibrationExpiryDate?.message}
              >
                <DateInput id="calibrationExpiryDate" type="date" {...form.register("calibrationExpiryDate")} />
              </FormField>
              <FormField
                label="Pressure Test Expiry Date"
                htmlFor="pressureTestExpiryDate"
                error={form.formState.errors.pressureTestExpiryDate?.message}
              >
                <DateInput id="pressureTestExpiryDate" type="date" {...form.register("pressureTestExpiryDate")} />
              </FormField>
              <FormField label="Last Cleaning Date" htmlFor="lastCleaningDate" error={form.formState.errors.lastCleaningDate?.message}>
                <DateInput id="lastCleaningDate" type="date" {...form.register("lastCleaningDate")} />
              </FormField>
              <FormField
                label="Hazardous Goods Permit Expiry"
                htmlFor="hazardousGoodsPermitExpiry"
                error={form.formState.errors.hazardousGoodsPermitExpiry?.message}
              >
                <DateInput id="hazardousGoodsPermitExpiry" type="date" {...form.register("hazardousGoodsPermitExpiry")} />
              </FormField>
              <div className="md:col-span-2 lg:col-span-3">
                <FormField
                  label="Compartment Details"
                  htmlFor="compartmentDetails"
                  error={form.formState.errors.compartmentDetails?.message}
                  hint='Use JSON, for example [{"name":"A","capacity":5000}]'
                >
                  <textarea
                    id="compartmentDetails"
                    rows={4}
                    className={cn(
                      "w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10",
                      "resize-y",
                    )}
                    {...form.register("compartmentDetails")}
                  />
                </FormField>
              </div>
            </div>
          ) : null}
          {selectedTransportType === "trailer" ? (
            <div className={formGridClassName}>
              <FormField label="Trailer Type" htmlFor="trailerTypeId" error={form.formState.errors.trailerTypeId?.message}>
                <Select id="trailerTypeId" {...form.register("trailerTypeId")} disabled={transportOptionsQuery.isLoading}>
                  <option value="">Select trailer type</option>
                  {(transportOptions?.trailerTypes ?? []).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField
                label="Trailer Registration Number"
                htmlFor="trailerRegistrationNumber"
                error={form.formState.errors.trailerRegistrationNumber?.message}
              >
                <Input id="trailerRegistrationNumber" {...form.register("trailerRegistrationNumber")} />
              </FormField>
              <FormField
                label="Trailer Chassis Number"
                htmlFor="trailerChassisNumber"
                error={form.formState.errors.trailerChassisNumber?.message}
              >
                <Input id="trailerChassisNumber" {...form.register("trailerChassisNumber")} />
              </FormField>
              <FormField
                label="Axle Configuration"
                htmlFor="trailerAxleConfiguration"
                error={form.formState.errors.trailerAxleConfiguration?.message}
              >
                <Input id="trailerAxleConfiguration" {...form.register("trailerAxleConfiguration")} />
              </FormField>
              <TransportNumberField id="axleCount" label="Axle Count" error={form.formState.errors.axleCount?.message} register={form.register("axleCount", { onChange: (event) => setTransportNumericValue("axleCount", event.target.value) })} />
              <TransportNumberField id="trailerLength" label="Trailer Length" error={form.formState.errors.trailerLength?.message} register={form.register("trailerLength", { onChange: (event) => setTransportNumericValue("trailerLength", event.target.value) })} />
              <TransportNumberField id="trailerTareWeight" label="Tare Weight" error={form.formState.errors.trailerTareWeight?.message} register={form.register("trailerTareWeight", { onChange: (event) => setTransportNumericValue("trailerTareWeight", event.target.value) })} />
              <TransportNumberField id="trailerMaxGrossWeight" label="Max Gross Weight" error={form.formState.errors.trailerMaxGrossWeight?.message} register={form.register("trailerMaxGrossWeight", { onChange: (event) => setTransportNumericValue("trailerMaxGrossWeight", event.target.value) })} />
              <TransportNumberField id="payloadCapacity" label="Payload Capacity" error={form.formState.errors.payloadCapacity?.message} register={form.register("payloadCapacity", { onChange: (event) => setTransportNumericValue("payloadCapacity", event.target.value) })} />
            </div>
          ) : null}
          {selectedTransportType === "truck" ? (
            <div className={formGridClassName}>
              <FormField label="Truck Body Type" htmlFor="truckBodyTypeId" error={form.formState.errors.truckBodyTypeId?.message}>
                <Select id="truckBodyTypeId" {...form.register("truckBodyTypeId")} disabled={transportOptionsQuery.isLoading}>
                  <option value="">Select truck body type</option>
                  {(transportOptions?.truckBodyTypes ?? []).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Axle Configuration" htmlFor="truckAxleConfiguration" error={form.formState.errors.truckAxleConfiguration?.message}>
                <Input id="truckAxleConfiguration" {...form.register("truckAxleConfiguration")} />
              </FormField>
              <FormField label="Permit Number" htmlFor="permitNumber" error={form.formState.errors.permitNumber?.message}>
                <Input id="permitNumber" {...form.register("permitNumber")} />
              </FormField>
              <TransportNumberField id="loadCapacity" label="Load Capacity (kg)" error={form.formState.errors.loadCapacity?.message} register={form.register("loadCapacity", { onChange: (event) => setTransportNumericValue("loadCapacity", event.target.value) })} />
              <TransportNumberField id="bodyLength" label="Body Length (ft)" error={form.formState.errors.bodyLength?.message} register={form.register("bodyLength", { onChange: (event) => setTransportNumericValue("bodyLength", event.target.value) })} />
              <TransportNumberField id="bodyWidth" label="Body Width (ft)" error={form.formState.errors.bodyWidth?.message} register={form.register("bodyWidth", { onChange: (event) => setTransportNumericValue("bodyWidth", event.target.value) })} />
              <TransportNumberField id="bodyHeight" label="Body Height (ft)" error={form.formState.errors.bodyHeight?.message} register={form.register("bodyHeight", { onChange: (event) => setTransportNumericValue("bodyHeight", event.target.value) })} />
              <FormField label="Is Covered" htmlFor="truckIsCovered">
                <div className="flex min-h-[42px] items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-700">
                  <input id="truckIsCovered" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("truckIsCovered")} />
                  <span>Covered body</span>
                </div>
              </FormField>
              <FormField label="Permit Expiry Date" htmlFor="permitExpiryDate" error={form.formState.errors.permitExpiryDate?.message}>
                <DateInput id="permitExpiryDate" type="date" {...form.register("permitExpiryDate")} />
              </FormField>
            </div>
          ) : null}
          {selectedTransportType === "pickup-van" ? (
            <div className={formGridClassName}>
              <FormField label="Pickup Van Type" htmlFor="pickupVanTypeId" error={form.formState.errors.pickupVanTypeId?.message}>
                <Select id="pickupVanTypeId" {...form.register("pickupVanTypeId")} disabled={transportOptionsQuery.isLoading}>
                  <option value="">Select pickup van type</option>
                  {(transportOptions?.pickupVanTypes ?? []).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <TransportNumberField id="pickupVanLoadCapacity" label="Load Capacity" error={form.formState.errors.pickupVanLoadCapacity?.message} register={form.register("pickupVanLoadCapacity", { onChange: (event) => setTransportNumericValue("pickupVanLoadCapacity", event.target.value) })} />
              <TransportNumberField id="cargoLength" label="Cargo Length" error={form.formState.errors.cargoLength?.message} register={form.register("cargoLength", { onChange: (event) => setTransportNumericValue("cargoLength", event.target.value) })} />
              <TransportNumberField id="cargoWidth" label="Cargo Width" error={form.formState.errors.cargoWidth?.message} register={form.register("cargoWidth", { onChange: (event) => setTransportNumericValue("cargoWidth", event.target.value) })} />
              <TransportNumberField id="cargoHeight" label="Cargo Height" error={form.formState.errors.cargoHeight?.message} register={form.register("cargoHeight", { onChange: (event) => setTransportNumericValue("cargoHeight", event.target.value) })} />
              <FormField label="Is Covered" htmlFor="pickupVanIsCovered">
                <div className="flex min-h-[42px] items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-slate-700">
                  <input id="pickupVanIsCovered" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("pickupVanIsCovered")} />
                  <span>Covered cargo area</span>
                </div>
              </FormField>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Route</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Origin" htmlFor="origin" error={form.formState.errors.origin?.message} required>
            <Input id="origin" {...form.register("origin")} />
          </FormField>
          <FormField label="Destination" htmlFor="destination" error={form.formState.errors.destination?.message} required>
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
        <div className={formGridClassName}>
          <FormField label="Sender Name" htmlFor="senderName" error={form.formState.errors.senderName?.message} required>
            <Input id="senderName" {...form.register("senderName")} />
          </FormField>
          <FormField
            label="Sender Phone Number"
            htmlFor="senderPhoneNumber"
            error={form.formState.errors.senderPhoneNumber?.message}
            hint="Must start with 03 and contain 11 digits"
            required
          >
            <Input
              id="senderPhoneNumber"
              inputMode="numeric"
              maxLength={12}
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
          <FormField label="Receiver Name" htmlFor="receiverName" error={form.formState.errors.receiverName?.message} required>
            <Input id="receiverName" {...form.register("receiverName")} />
          </FormField>
          <FormField
            label="Receiver Phone Number"
            htmlFor="receiverPhoneNumber"
            error={form.formState.errors.receiverPhoneNumber?.message}
            hint="Must start with 03 and contain 11 digits"
            required
          >
            <Input
              id="receiverPhoneNumber"
              inputMode="numeric"
              maxLength={12}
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
        <div className={formGridClassName}>
          <FormField label="Serial Number" htmlFor="serialNumber" error={form.formState.errors.serialNumber?.message}>
            <Input
              id="serialNumber"
              inputMode="numeric"
              {...form.register("serialNumber", {
                onChange: (event) => setNumericValue("serialNumber", event.target.value),
              })}
            />
          </FormField>
          <div className="md:col-span-2 lg:col-span-3">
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
          </div>
          <div className="grid gap-4 md:col-span-2 md:grid-cols-3 lg:col-span-3">
            <FormField label="Quantity" htmlFor="quantity" error={form.formState.errors.quantity?.message} required>
              <Input
                id="quantity"
                inputMode="numeric"
                {...form.register("quantity", {
                  onChange: (event) => setNumericValue("quantity", event.target.value),
                })}
              />
            </FormField>
            <FormField label="Factor" htmlFor="factor" error={form.formState.errors.factor?.message} required>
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
          <FormField label="Total Fare" htmlFor="totalFare" error={form.formState.errors.totalFare?.message} required>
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
        <div className={formGridClassName}>
          <FormField label="Currency" htmlFor="currency" error={form.formState.errors.currency?.message} required>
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
        <div className={formGridClassName}>
          <FormField
            label="Issue Date & Time"
            htmlFor="issueDateTime"
            error={form.formState.errors.issueDateTime?.message}
            required
          >
            <DateInput id="issueDateTime" type="datetime-local" {...form.register("issueDateTime")} />
          </FormField>
          <FormField label="Issued By" htmlFor="issuedBy" error={form.formState.errors.issuedBy?.message} required>
            <Input id="issuedBy" {...form.register("issuedBy")} />
          </FormField>
          <FormField
            label="Departure Date & Time"
            htmlFor="departureDateTime"
            error={form.formState.errors.departureDateTime?.message}
            required
          >
            <DateInput id="departureDateTime" type="datetime-local" {...form.register("departureDateTime")} />
          </FormField>
          <FormField
            label="Arrival Date & Time"
            htmlFor="arrivalDateTime"
            error={form.formState.errors.arrivalDateTime?.message}
            required
          >
            <DateInput id="arrivalDateTime" type="datetime-local" {...form.register("arrivalDateTime")} />
          </FormField>
        </div>
      </div>

      <SubmitButton loading={loading}>{submitLabel}</SubmitButton>
    </form>
  );
}

function TransportNumberField({
  id,
  label,
  error,
  register,
}: {
  id: string;
  label: string;
  error?: string;
  register: UseFormRegisterReturn;
}) {
  return (
    <FormField label={label} htmlFor={id} error={error}>
      <Input id={id} inputMode="decimal" pattern="[0-9.]*" {...register} />
    </FormField>
  );
}
