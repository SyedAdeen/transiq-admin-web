"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFieldArray, useForm, useFormState, useWatch, type UseFormRegisterReturn } from "react-hook-form";

import { DateInput } from "@/components/forms/date-input";
import { handleEnterKeyAsNextField } from "@/components/forms/form-keyboard";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useTransportDetailsOptionsQuery } from "@/features/bilty/hooks";
import { PakistanCitySelect } from "@/features/bilty/components/pakistan-city-select";
import { RouteBuilder } from "@/features/bilty/components/route-builder";
import { biltySchema, type BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useDriversQuery } from "@/features/drivers/hooks";
import type { Driver } from "@/features/drivers/types";
import { useTermsAndConditionsQuery } from "@/features/terms-and-conditions/hooks";
import {
  canManageTermsAndConditions,
  normalizeTermsClauses,
} from "@/features/terms-and-conditions/utils/terms-and-conditions";
import type { Vehicle } from "@/features/vehicles/types";
import { useVehicleTypesQuery, useVehiclesQuery } from "@/features/vehicles/hooks";
import { getVehicleTypeName } from "@/features/vehicles/utils/vehicle-types";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import {
  biltyCurrencyOptions,
  biltyFactorOptions,
  biltyGoodsUnitOptions,
  createEmptyGoodsRow,
  getBiltyFormDefaults,
  keepDigitsOnly,
  keepLettersAndSpaces,
  keepNumericInput,
  normalizeTransportType,
  transportDetailFieldNames,
  type NormalizedTransportType,
} from "@/features/bilty/utils/bilty-form";
import { APP_ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { formatCnic, formatPakPhoneNumber } from "@/lib/utils/format";

const formGridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-4";

type BiltyFormDefaultValues = Partial<BiltyFormValues> & {
  preparedBy?: ReactNode;
  verifiedBy?: ReactNode;
  approvedBy?: ReactNode;
};

type BiltyFormDraft = {
  values?: Partial<BiltyFormValues>;
  vehicleTypeId?: string;
  manualVehicleTypeId?: string;
};

function mergeCurrentOption<T extends { id: string }>(options: T[] | undefined, currentOption: T | null | undefined, currentId?: string) {
  const availableOptions = options ?? [];

  if (!currentOption || currentOption.id !== currentId || availableOptions.some((option) => option.id === currentOption.id)) {
    return availableOptions;
  }

  return [currentOption, ...availableOptions];
}

function getDriverOptionLabel(driver: Driver) {
  return driver.name;
}

function getVehicleOptionLabel(vehicle: Vehicle) {
  return vehicle.vehicleNumber;
}

function readBiltyFormDraft(storageKey: string) {
  try {
    const rawDraft = window.localStorage.getItem(storageKey);

    if (!rawDraft) {
      return null;
    }

    const draft = JSON.parse(rawDraft) as BiltyFormDraft;
    return draft && typeof draft === "object" ? draft : null;
  } catch {
    return null;
  }
}

function writeBiltyFormDraft(storageKey: string, draft: BiltyFormDraft) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(draft));
  } catch {
    // The form should keep working even when browser storage is unavailable.
  }
}

export function BiltyForm({
  defaultValues,
  currentDriver,
  currentVehicle,
  onSubmit,
  loading,
  submitLabel = "Create bilty",
  requestSection,
  submitDisabled,
  draftStorageKey,
}: {
  defaultValues?: BiltyFormDefaultValues;
  currentDriver?: Driver | null;
  currentVehicle?: Vehicle | null;
  onSubmit: (values: BiltyFormValues, transportType?: NormalizedTransportType) => Promise<void>;
  loading?: boolean;
  submitLabel?: string;
  requestSection?: React.ReactNode;
  submitDisabled?: boolean;
  draftStorageKey?: string;
}) {
  const driversQuery = useDriversQuery();
  const vehiclesQuery = useVehiclesQuery();
  const vehicleTypesQuery = useVehicleTypesQuery();
  const transportOptionsQuery = useTransportDetailsOptionsQuery();
  const termsQuery = useTermsAndConditionsQuery();
  const userRole = useAuthStore((state) => state.user?.role);
  const currentUser = useAuthStore((state) => state.user);
  const previousTransportTypeRef = useRef<NormalizedTransportType | undefined>(undefined);
  const hasHydratedDraftRef = useRef(false);
  const isHydratingDraftRef = useRef(false);
  const hasStoredDraftRef = useRef(false);
  const [draggedGoodsRowIndex, setDraggedGoodsRowIndex] = useState<number | null>(null);
  const [manualVehicleTypeId, setSelectedVehicleTypeId] = useState("");
  const form = useForm<BiltyFormValues>({
    resolver: zodResolver(biltySchema),
    defaultValues: getBiltyFormDefaults(defaultValues),
  });
  const { isDirty } = useFormState({ control: form.control });
  useClearFieldErrorsOnChange(form);
  const watchedFormValues = useWatch({ control: form.control });
  const watchedDriverId = useWatch({ control: form.control, name: "driverId" });
  const watchedVehicleId = useWatch({ control: form.control, name: "vehicleId" });
  const watchedGoodsRows = useWatch({ control: form.control, name: "goodsRows" });
  const watchedOrigin = useWatch({ control: form.control, name: "origin" }) ?? "";
  const watchedDestination = useWatch({ control: form.control, name: "destination" }) ?? "";
  const watchedRouteRowsValue = useWatch({ control: form.control, name: "routeRows" });
  const watchedRouteRows = useMemo(() => watchedRouteRowsValue ?? [], [watchedRouteRowsValue]);
  const watchedDepartureDateTime = useWatch({ control: form.control, name: "departureDateTime" }) ?? "";
  const watchedArrivalDateTime = useWatch({ control: form.control, name: "arrivalDateTime" }) ?? "";
  const watchedContainerTypeId = useWatch({ control: form.control, name: "containerTypeId" });
  const watchedTermsAndConditionsId = useWatch({ control: form.control, name: "termsAndConditionsId" }) ?? "";
  const driverOptions = useMemo(
    () => mergeCurrentOption(driversQuery.data, currentDriver, watchedDriverId),
    [currentDriver, driversQuery.data, watchedDriverId],
  );
  const allVehicleOptions = useMemo(
    () => mergeCurrentOption(vehiclesQuery.data, currentVehicle, watchedVehicleId),
    [currentVehicle, vehiclesQuery.data, watchedVehicleId],
  );
  const availableVehicleTypes = useMemo(() => {
    const vehicleTypeIdsWithVehicles = new Set(allVehicleOptions.map((vehicle) => vehicle.vehicleTypeId).filter(Boolean));
    const legacyVehicleTypeNamesWithVehicles = new Set(
      allVehicleOptions
        .filter((vehicle) => !vehicle.vehicleTypeId && vehicle.type)
        .map((vehicle) => vehicle.type),
    );

    return (vehicleTypesQuery.data ?? []).filter(
      (vehicleType) => vehicleTypeIdsWithVehicles.has(vehicleType.id) || legacyVehicleTypeNamesWithVehicles.has(vehicleType.name),
    );
  }, [allVehicleOptions, vehicleTypesQuery.data]);
  const selectedVehicle = allVehicleOptions.find((vehicle) => vehicle.id === watchedVehicleId);
  const inferredVehicleTypeId = useMemo(() => {
    if (selectedVehicle?.vehicleTypeId) {
      return selectedVehicle.vehicleTypeId;
    }

    if (selectedVehicle?.type) {
      return availableVehicleTypes.find((vehicleType) => vehicleType.name === selectedVehicle.type)?.id ?? "";
    }

    return "";
  }, [availableVehicleTypes, selectedVehicle]);
  const selectedVehicleTypeId = inferredVehicleTypeId || manualVehicleTypeId;
  const selectedVehicleType = availableVehicleTypes.find((vehicleType) => vehicleType.id === selectedVehicleTypeId);
  const vehicleOptions = useMemo(
    () =>
      allVehicleOptions.filter((vehicle) => {
        if (!selectedVehicleTypeId) {
          return false;
        }

        if (vehicle.vehicleTypeId === selectedVehicleTypeId) {
          return true;
        }

        return !vehicle.vehicleTypeId && selectedVehicleType && vehicle.type === selectedVehicleType.name;
      }),
    [allVehicleOptions, selectedVehicleType, selectedVehicleTypeId],
  );
  const selectedDriver = driverOptions.find((driver) => driver.id === watchedDriverId);
  const selectedTransportType = normalizeTransportType(getVehicleTypeName(selectedVehicle ?? { type: "" }));
  const transportOptions = transportOptionsQuery.data;
  const canManageTerms = canManageTermsAndConditions(userRole);
  const selectableTerms = useMemo(
    () =>
      (termsQuery.data ?? []).filter(
        (terms) =>
          terms.approvalStatus === "APPROVED" &&
          terms.isActive &&
          !terms.archivedAt &&
          normalizeTermsClauses(terms.clauses).length,
      ),
    [termsQuery.data],
  );
  const selectedTerms = selectableTerms.find((terms) => terms.id === watchedTermsAndConditionsId);
  const selectedTermClauses = useMemo(() => normalizeTermsClauses(selectedTerms?.clauses ?? null), [selectedTerms?.clauses]);
  const goodsRows = useFieldArray({
    control: form.control,
    name: "goodsRows",
  });
  const routeRows = useFieldArray({
    control: form.control,
    name: "routeRows",
  });
  const goodsTotals = (watchedGoodsRows ?? []).reduce(
    (totals, row) => ({
      totalFare: totals.totalFare + Number(row.totalFare || 0),
      advanceReceived: totals.advanceReceived + Number(row.advanceReceived || 0),
      balanceRemaining: totals.balanceRemaining + Number(row.balanceRemaining || 0),
    }),
    { totalFare: 0, advanceReceived: 0, balanceRemaining: 0 },
  );
  const goodsDestinationOptions = Array.from(
    new Set([...watchedRouteRows.map((row) => row.destination.trim()).filter(Boolean), watchedDestination.trim()].filter(Boolean)),
  ).map((destination) => ({ label: destination, value: destination }));

  useEffect(() => {
    if (!draftStorageKey) {
      form.reset(getBiltyFormDefaults(defaultValues));
      return;
    }

    if (!hasHydratedDraftRef.current) {
      hasHydratedDraftRef.current = true;
      const draft = readBiltyFormDraft(draftStorageKey);

      if (draft?.values) {
        const draftVehicleTypeId = draft.vehicleTypeId ?? draft.manualVehicleTypeId ?? "";

        isHydratingDraftRef.current = true;
        form.reset(getBiltyFormDefaults({ ...defaultValues, ...draft.values }));
        hasStoredDraftRef.current = true;
        window.setTimeout(() => {
          setSelectedVehicleTypeId(draftVehicleTypeId);
          isHydratingDraftRef.current = false;
        }, 0);
        return;
      }
    }

    if (!hasStoredDraftRef.current) {
      form.reset(getBiltyFormDefaults(defaultValues));
    }
  }, [defaultValues, draftStorageKey, form]);

  useEffect(() => {
    if (!draftStorageKey || !hasHydratedDraftRef.current || isHydratingDraftRef.current || (!isDirty && !manualVehicleTypeId)) {
      return;
    }

    hasStoredDraftRef.current = true;
    writeBiltyFormDraft(draftStorageKey, {
      values: form.getValues(),
      vehicleTypeId: selectedVehicleTypeId,
    });
  }, [draftStorageKey, form, isDirty, manualVehicleTypeId, selectedVehicleTypeId, watchedFormValues]);

  useEffect(() => {
    if (vehiclesQuery.isLoading || vehicleTypesQuery.isLoading) {
      return;
    }

    if (!watchedVehicleId || !selectedVehicleTypeId) {
      return;
    }

    if (!vehicleOptions.some((vehicle) => vehicle.id === watchedVehicleId)) {
      form.setValue("vehicleId", "", { shouldDirty: true, shouldValidate: true });
    }
  }, [form, selectedVehicleTypeId, vehicleOptions, vehicleTypesQuery.isLoading, vehiclesQuery.isLoading, watchedVehicleId]);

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

  useEffect(() => {
    if ((watchedGoodsRows ?? []).some((row) => row.totalQtyDestination)) {
      void form.trigger("goodsRows");
    }
  }, [form, watchedDestination, watchedGoodsRows, watchedRouteRows]);

  useEffect(() => {
    if (watchedRouteRows.length) {
      void form.trigger("routeRows");
    }
  }, [form, watchedArrivalDateTime, watchedDepartureDateTime, watchedRouteRows]);

  useEffect(() => {
    (watchedGoodsRows ?? []).forEach((row, index) => {
      const nextBalance = Math.max(Number(row.totalFare || 0) - Number(row.advanceReceived || 0), 0);
      const nextValue = nextBalance ? String(nextBalance) : "";

      if (row.balanceRemaining !== nextValue) {
        form.setValue(`goodsRows.${index}.balanceRemaining`, nextValue, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
    });
  }, [form, watchedGoodsRows]);

  function setGoodsNumericValue(index: number, field: "totalUnit" | "totalFare" | "advanceReceived", value: string) {
    form.setValue(`goodsRows.${index}.${field}`, keepDigitsOnly(value), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function reindexGoodsRows() {
    form.getValues("goodsRows").forEach((_, index) => {
      form.setValue(`goodsRows.${index}.srNo`, String(index + 1), {
        shouldDirty: true,
        shouldValidate: true,
      });
    });
  }

  function setGoodsWeightValue(index: number, value: string) {
    form.setValue(`goodsRows.${index}.weight`, keepNumericInput(value), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function addGoodsRow(focus = true) {
    const nextIndex = goodsRows.fields.length;
    goodsRows.append({ ...createEmptyGoodsRow(), srNo: String(nextIndex + 1) });

    if (focus) {
      window.setTimeout(() => form.setFocus(`goodsRows.${nextIndex}.particular`), 0);
    }
  }

  function removeGoodsRow(index: number) {
    if (goodsRows.fields.length === 1) {
      return;
    }

    goodsRows.remove(index);
    window.setTimeout(reindexGoodsRows, 0);
  }

  function handleLastGoodsInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>, index: number) {
    if (index !== goodsRows.fields.length - 1) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (event.shiftKey || event.metaKey) {
        addGoodsRow();
      }
    }
  }

  function handleGoodsRowDrop(targetIndex: number) {
    if (draggedGoodsRowIndex === null || draggedGoodsRowIndex === targetIndex) {
      setDraggedGoodsRowIndex(null);
      return;
    }

    goodsRows.move(draggedGoodsRowIndex, targetIndex);
    window.setTimeout(reindexGoodsRows, 0);
    setDraggedGoodsRowIndex(null);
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
      <input type="hidden" {...form.register("status")} />
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Header</h2>
        </div>
        <div className={formGridClassName}>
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
          <FormField label="Vehicle Type" htmlFor="transportVehicleTypeId" required>
            <Select
              id="transportVehicleTypeId"
              value={selectedVehicleTypeId}
              disabled={vehicleTypesQuery.isLoading}
              onChange={(event) => {
                setSelectedVehicleTypeId(event.target.value);
                form.setValue("vehicleId", "", { shouldDirty: true, shouldValidate: true });
              }}
            >
              <option value="">Select vehicle type</option>
              {availableVehicleTypes.map((vehicleType) => (
                <option key={vehicleType.id} value={vehicleType.id}>
                  {vehicleType.name}
                </option>
              ))}
            </Select>
            {vehicleTypesQuery.isError ? <p className="mt-1 text-xs text-amber-700">Unable to load vehicle types.</p> : null}
            {!vehicleTypesQuery.isLoading && !vehiclesQuery.isLoading && !availableVehicleTypes.length ? (
              <p className="mt-1 text-xs text-slate-500">No vehicle types have vehicles yet.</p>
            ) : null}
          </FormField>
          <FormField label="Vehicle" htmlFor="vehicleId" error={form.formState.errors.vehicleId?.message} required>
            <Select id="vehicleId" {...form.register("vehicleId")} disabled={vehiclesQuery.isLoading || !selectedVehicleTypeId}>
              <option value="">{selectedVehicleTypeId ? "Select vehicle" : "Select vehicle type first"}</option>
              {vehicleOptions.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {getVehicleOptionLabel(vehicle)}
                </option>
              ))}
            </Select>
            {vehiclesQuery.isError ? <p className="mt-1 text-xs text-amber-700">Unable to load vehicles.</p> : null}
          </FormField>
          <FormField label="Vehicle Make" htmlFor="vehicleMakeMirror">
            <Input id="vehicleMakeMirror" value={selectedVehicle?.make ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Vehicle Chassis Number" htmlFor="vehicleChassisNumberMirror">
            <Input id="vehicleChassisNumberMirror" value={selectedVehicle?.chassisNumber ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver" htmlFor="driverId" error={form.formState.errors.driverId?.message} required>
            <Select id="driverId" {...form.register("driverId")} disabled={driversQuery.isLoading}>
              <option value="">Select driver</option>
              {driverOptions.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {getDriverOptionLabel(driver)}
                </option>
              ))}
            </Select>
            {driversQuery.isError ? <p className="mt-1 text-xs text-amber-700">Unable to load drivers.</p> : null}
          </FormField>
          <FormField label="Driver CNIC" htmlFor="driverCnicMirror">
            <Input id="driverCnicMirror" value={formatCnic(selectedDriver?.cnic)} disabled readOnly />
          </FormField>
          <FormField label="Driver License" htmlFor="driverLicenseMirror">
            <Input id="driverLicenseMirror" value={selectedDriver?.licenseNumber ?? ""} disabled readOnly />
          </FormField>
          <FormField label="Driver Mobile" htmlFor="driverPhoneMirror">
            <Input id="driverPhoneMirror" value={formatPakPhoneNumber(selectedDriver?.phoneNumber)} disabled readOnly />
          </FormField>
          <FormField label="Route Permit Number" htmlFor="routePermitNumber" error={form.formState.errors.routePermitNumber?.message}>
            <Input id="routePermitNumber" {...form.register("routePermitNumber")} />
          </FormField>
          <FormField label="Digital Invoice Number" htmlFor="digitalInvoiceNumber" error={form.formState.errors.digitalInvoiceNumber?.message}>
            <Input id="digitalInvoiceNumber" {...form.register("digitalInvoiceNumber")} />
          </FormField>
        </div>
      </div>

      {selectedTransportType === "trailer" ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Transport Details</h2>
          </div>
          {transportOptionsQuery.isError ? (
            <p className="text-sm text-amber-700">Unable to load transport detail options.</p>
          ) : null}
          <div className={formGridClassName}>
            <FormField label="Container Type" htmlFor="containerTypeId" error={form.formState.errors.containerTypeId?.message}>
              <DownwardSelect
                id="containerTypeId"
                placeholder="Select container type"
                value={watchedContainerTypeId}
                disabled={transportOptionsQuery.isLoading}
                options={(transportOptions?.containerTypes ?? []).map((option) => ({ value: option.id, label: option.name }))}
                onChange={(value) => form.setValue("containerTypeId", value, { shouldDirty: true, shouldValidate: true })}
              />
            </FormField>
            <FormField label="Container Number" htmlFor="containerNumber" error={form.formState.errors.containerNumber?.message}>
              <Input
                id="containerNumber"
                maxLength={11}
                placeholder="MSKU1234567"
                {...form.register("containerNumber", {
                  onChange: (event) => {
                    form.setValue("containerNumber", event.target.value.toUpperCase(), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  },
                })}
              />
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
        </div>
      ) : null}

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Route</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Origin" htmlFor="origin" error={form.formState.errors.origin?.message} required>
            <PakistanCitySelect
              id="origin"
              value={watchedOrigin}
              onChange={(value) => form.setValue("origin", value, { shouldDirty: true, shouldValidate: true })}
              placeholder="Select origin"
            />
          </FormField>
          <FormField label="Destination" htmlFor="destination" error={form.formState.errors.destination?.message} required>
            <PakistanCitySelect
              id="destination"
              value={watchedDestination}
              onChange={(value) => form.setValue("destination", value, { shouldDirty: true, shouldValidate: true })}
              placeholder="Select destination"
            />
          </FormField>
          <FormField
            label="Origin Departure Date & Time"
            htmlFor="departureDateTime"
            error={form.formState.errors.departureDateTime?.message}
            required
          >
            <DateInput id="departureDateTime" type="datetime-local" {...form.register("departureDateTime")} />
          </FormField>
          <FormField
            label="Destination Arrival Date & Time"
            htmlFor="arrivalDateTime"
            error={form.formState.errors.arrivalDateTime?.message}
            required
          >
            <DateInput id="arrivalDateTime" type="datetime-local" {...form.register("arrivalDateTime")} />
          </FormField>
        </div>
        {/* <FormField label="Route" htmlFor="route" error={form.formState.errors.route?.message}>
          <Input id="route" placeholder="Lahore to Karachi via M-5" {...form.register("route")} />
        </FormField> */}
        <RouteBuilder
          origin={watchedOrigin}
          destination={watchedDestination}
          originDepartureTime={watchedDepartureDateTime}
          destinationArrivalTime={watchedArrivalDateTime}
          routeRows={watchedRouteRows}
          fieldArray={routeRows}
          errors={form.formState.errors.routeRows}
        />
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Sender / Receiver</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Sender Name" htmlFor="senderName" error={form.formState.errors.senderName?.message} required>
            <Input
              id="senderName"
              {...form.register("senderName", {
                onChange: (event) => {
                  form.setValue("senderName", keepLettersAndSpaces(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Sender address" htmlFor="senderAddress" error={form.formState.errors.senderAddress?.message} required>
            <Input id="senderAddress" {...form.register("senderAddress")} />
          </FormField>
          <FormField
            label="Sender contact person"
            htmlFor="senderContactPerson"
            error={form.formState.errors.senderContactPerson?.message}
            required
          >
            <Input
              id="senderContactPerson"
              {...form.register("senderContactPerson", {
                onChange: (event) => {
                  form.setValue("senderContactPerson", keepLettersAndSpaces(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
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
          <FormField label="Sender STR Number" htmlFor="senderStrNumber" error={form.formState.errors.senderStrNumber?.message}>
            <Input
              id="senderStrNumber"
              inputMode="numeric"
              {...form.register("senderStrNumber", {
                onChange: (event) => {
                  form.setValue("senderStrNumber", keepDigitsOnly(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Sender NTN Number" htmlFor="senderNtnNumber" error={form.formState.errors.senderNtnNumber?.message} required>
            <Input
              id="senderNtnNumber"
              inputMode="numeric"
              maxLength={13}
              {...form.register("senderNtnNumber", {
                onChange: (event) => {
                  form.setValue("senderNtnNumber", keepDigitsOnly(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Receiver Name" htmlFor="receiverName" error={form.formState.errors.receiverName?.message} required>
            <Input
              id="receiverName"
              {...form.register("receiverName", {
                onChange: (event) => {
                  form.setValue("receiverName", keepLettersAndSpaces(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Receiver address" htmlFor="receiverAddress" error={form.formState.errors.receiverAddress?.message} required>
            <Input id="receiverAddress" {...form.register("receiverAddress")} />
          </FormField>
          <FormField
            label="Receiver contact person"
            htmlFor="receiverContactPerson"
            error={form.formState.errors.receiverContactPerson?.message}
            required
          >
            <Input
              id="receiverContactPerson"
              {...form.register("receiverContactPerson", {
                onChange: (event) => {
                  form.setValue("receiverContactPerson", keepLettersAndSpaces(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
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
          <FormField label="Receiver STR Number" htmlFor="receiverStrNumber" error={form.formState.errors.receiverStrNumber?.message}>
            <Input
              id="receiverStrNumber"
              inputMode="numeric"
              {...form.register("receiverStrNumber", {
                onChange: (event) => {
                  form.setValue("receiverStrNumber", keepDigitsOnly(event.target.value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                },
              })}
            />
          </FormField>
          <FormField label="Receiver NTN Number" htmlFor="receiverNtnNumber" error={form.formState.errors.receiverNtnNumber?.message} required>
            <Input
              id="receiverNtnNumber"
              inputMode="numeric"
              maxLength={13}
              {...form.register("receiverNtnNumber", {
                onChange: (event) => {
                  form.setValue("receiverNtnNumber", keepDigitsOnly(event.target.value), {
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
        <div className="max-w-xs">
          <FormField label="Currency" htmlFor="currency" error={form.formState.errors.currency?.message} required>
            <Select id="currency" {...form.register("currency")}>
              {biltyCurrencyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <div
          className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-white"
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.shiftKey || event.metaKey)) {
              event.preventDefault();
              event.stopPropagation();
              addGoodsRow();
            }
          }}
        >
          <table className="min-w-[1440px] w-full border-collapse text-sm">
            <thead className="bg-[var(--color-surface-muted)] text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Sr.</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Particular</th>
                <th className="min-w-36 border-b border-[var(--color-border)] px-3 py-2 text-left">Unit</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Total unit</th>
                <th className="min-w-36 border-b border-[var(--color-border)] px-3 py-2 text-left">Factor</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Weight</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Destination</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Total fare</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Received</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Balance</th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {goodsRows.fields.map((row, index) => (
                <tr
                  key={row.id}
                  draggable
                  className={draggedGoodsRowIndex === index ? "opacity-60" : undefined}
                  onDragStart={() => setDraggedGoodsRowIndex(index)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleGoodsRowDrop(index)}
                  onDragEnd={() => setDraggedGoodsRowIndex(null)}
                >
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Input
                      inputMode="numeric"
                      className="h-10 bg-[var(--color-surface-muted)]"
                      readOnly
                      {...form.register(`goodsRows.${index}.srNo`)}
                    />
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.srNo?.message} />
                  </td>
                  <td className="min-w-64 border-b border-[var(--color-border)] p-2 align-top">
                    <Input className="h-10" {...form.register(`goodsRows.${index}.particular`)} />
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.particular?.message} />
                  </td>
                  <td className="min-w-36 border-b border-[var(--color-border)] p-2 align-top">
                    <Select className="h-10" {...form.register(`goodsRows.${index}.unit`)}>
                      <option value="">Select</option>
                      {biltyGoodsUnitOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.unit?.message} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Input
                      inputMode="numeric"
                      className="h-10"
                      {...form.register(`goodsRows.${index}.totalUnit`, {
                        onChange: (event) => setGoodsNumericValue(index, "totalUnit", event.target.value),
                      })}
                    />
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.totalUnit?.message} />
                  </td>
                  <td className="min-w-36 border-b border-[var(--color-border)] p-2 align-top">
                    <Select className="h-10" {...form.register(`goodsRows.${index}.factor`)}>
                      <option value="">Select</option>
                      {biltyFactorOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.factor?.message} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Input
                      inputMode="decimal"
                      pattern="[0-9.]*"
                      className="h-10"
                      {...form.register(`goodsRows.${index}.weight`, {
                        onChange: (event) => setGoodsWeightValue(index, event.target.value),
                      })}
                    />
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.weight?.message} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Select
                      className="h-10"
                      {...form.register(`goodsRows.${index}.totalQtyDestination`)}
                      disabled={!goodsDestinationOptions.length}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && (event.shiftKey || event.metaKey)) {
                          event.preventDefault();
                          addGoodsRow();
                        }
                      }}
                    >
                      <option value="">{goodsDestinationOptions.length ? "Select" : "Select route first"}</option>
                      {watchedGoodsRows?.[index]?.totalQtyDestination &&
                      !goodsDestinationOptions.some((option) => option.value === watchedGoodsRows[index]?.totalQtyDestination) ? (
                        <option value={watchedGoodsRows[index]?.totalQtyDestination}>
                          Invalid: {watchedGoodsRows[index]?.totalQtyDestination}
                        </option>
                      ) : null}
                      {goodsDestinationOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.totalQtyDestination?.message} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Input
                      inputMode="numeric"
                      className="h-10"
                      {...form.register(`goodsRows.${index}.totalFare`, {
                        onChange: (event) => setGoodsNumericValue(index, "totalFare", event.target.value),
                      })}
                    />
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.totalFare?.message} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Input
                      inputMode="numeric"
                      className="h-10"
                      {...form.register(`goodsRows.${index}.advanceReceived`, {
                        onChange: (event) => setGoodsNumericValue(index, "advanceReceived", event.target.value),
                      })}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.stopPropagation();
                        }

                        handleLastGoodsInputKeyDown(event, index);
                      }}
                    />
                    <GoodsCellError message={form.formState.errors.goodsRows?.[index]?.advanceReceived?.message} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Input className="h-10 bg-[var(--color-surface-muted)]" readOnly {...form.register(`goodsRows.${index}.balanceRemaining`)} />
                  </td>
                  <td className="border-b border-[var(--color-border)] p-2 align-top">
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-10 px-3 py-0"
                      onClick={() => removeGoodsRow(index)}
                      disabled={goodsRows.fields.length === 1}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[var(--color-surface-muted)] font-semibold text-slate-800">
              <tr>
                <td className="px-3 py-3" colSpan={7}>Totals</td>
                <td className="px-3 py-3">{goodsTotals.totalFare || ""}</td>
                <td className="px-3 py-3">{goodsTotals.advanceReceived || ""}</td>
                <td className="px-3 py-3">{goodsTotals.balanceRemaining || ""}</td>
                <td className="px-3 py-3" />
              </tr>
            </tfoot>
          </table>
        </div>
        <Button type="button" variant="secondary" className="h-9 px-3 py-0" onClick={() => addGoodsRow()}>
          Add row
        </Button>
        {typeof form.formState.errors.goodsRows?.message === "string" ? (
          <p className="text-xs text-rose-600">{form.formState.errors.goodsRows.message}</p>
        ) : null}
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Workflow</h2>
        </div>
        <div className={formGridClassName}>
          <FormField label="Issued By" htmlFor="issuedBy" error={form.formState.errors.issuedBy?.message}>
            <Input id="issuedBy" {...form.register("issuedBy")} />
          </FormField>
          <ReadOnlyWorkflowField label="Prepared by" value={defaultValues?.preparedBy ?? currentUser?.fullName ?? currentUser?.email ?? "Authenticated creator"} />
          <ReadOnlyWorkflowField label="Verified by" value={defaultValues?.verifiedBy ?? "Pending"} />
          <ReadOnlyWorkflowField label="Approved by" value={defaultValues?.approvedBy ?? "Pending"} />
        </div>
      </div>

      <div className="space-y-4">
        <FormField label="Terms & conditions" htmlFor="termsConditions" error={form.formState.errors.termsConditions?.message} required>
          <div className="space-y-3">
            {termsQuery.isLoading ? (
              <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-3 text-sm text-slate-600">
                Loading terms and conditions...
              </p>
            ) : selectableTerms.length ? (
              <>
                <div className="max-w-md">
                  <FormField label="Select terms" htmlFor="termsAndConditionsId" error={form.formState.errors.termsAndConditionsId?.message} required>
                    <Select
                      id="termsAndConditionsId"
                      {...form.register("termsAndConditionsId", {
                        onChange: () => {
                          form.setValue("termsConditions", false, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        },
                      })}
                    >
                      <option value="">Select terms and conditions</option>
                      {selectableTerms.map((terms) => (
                        <option key={terms.id} value={terms.id}>
                          {terms.title}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-3">
                  <div className="space-y-2">
                    {selectedTerms ? (
                      <>
                        <p className="text-sm font-semibold text-slate-900">
                          {selectedTerms.title}
                        </p>
                        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                          {selectedTermClauses.map((term) => (
                            <li key={term}>{term}</li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p className="text-sm text-slate-600">Select a terms title to preview its clauses.</p>
                    )}
                  </div>
                </div>
                <label className="flex min-h-[42px] items-center gap-3 text-sm font-medium text-slate-700">
                  <input id="termsConditions" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("termsConditions")} />
                  <span>Accepted</span>
                </label>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">No approved active terms and conditions found.</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {canManageTerms
                    ? "Add and approve active terms and conditions before creating a bilty."
                    : "Please ask an admin to add approved active terms and conditions before creating a bilty."}
                </p>
                <Link href={APP_ROUTES.termsAndConditions} className="mt-3 inline-flex text-sm font-semibold text-[var(--color-primary)]">
                  {canManageTerms ? "Add terms and conditions" : "View terms and conditions"}
                </Link>
              </div>
            )}
          </div>
        </FormField>
        </div>

      {requestSection}
      <SubmitButton loading={loading} disabled={submitDisabled || (!termsQuery.isLoading && !selectableTerms.length)}>
        {submitLabel}
      </SubmitButton>
    </form>
  );
}

function ReadOnlyWorkflowField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-medium text-slate-900">{value}</p>
    </div>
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

function GoodsCellError({ message }: { message?: string }) {
  return <p className="mt-1 min-h-4 text-[11px] leading-tight text-rose-600">{message ?? ""}</p>;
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
  value?: string;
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
        <span className="truncate">{selectedLabel || placeholder}</span>
        <span className="ml-3 text-xs text-slate-500">v</span>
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
