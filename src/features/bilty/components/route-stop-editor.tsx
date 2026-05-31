"use client";

import { useState } from "react";

import { DateInput } from "@/components/forms/date-input";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { PakistanCitySelect } from "@/features/bilty/components/pakistan-city-select";
import { RoutePreview, type RoutePreviewStop } from "@/features/bilty/components/route-preview";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";

type RouteStopValue = BiltyFormValues["routeRows"][number];
type StopTimeWindow = {
  arrivalTime: string;
  departureTime: string;
};

const emptyStop: RouteStopValue = {
  destination: "",
  arrivalTime: "",
  departureTime: "",
};

function getTime(value: string) {
  return value ? new Date(value).getTime() : undefined;
}

function getStopStart(value: StopTimeWindow) {
  return getTime(value.arrivalTime) ?? getTime(value.departureTime);
}

function getStopEnd(value: StopTimeWindow) {
  return getTime(value.departureTime) ?? getTime(value.arrivalTime);
}

function validateStop(
  value: RouteStopValue,
  blockedDestinations: readonly string[],
  routeStartTime: string,
  routeEndTime: string,
  otherStops: readonly StopTimeWindow[],
) {
  const errors: Partial<Record<keyof RouteStopValue, string>> = {};
  const routeStart = getTime(routeStartTime);
  const routeEnd = getTime(routeEndTime);
  const stopStart = getStopStart(value);
  const stopEnd = getStopEnd(value);

  if (!value.destination.trim()) {
    errors.destination = "Stop destination is required.";
  } else if (blockedDestinations.includes(value.destination.trim())) {
    errors.destination = "Choose a different stop destination.";
  }

  if (
    value.arrivalTime &&
    value.departureTime &&
    new Date(value.arrivalTime).getTime() > new Date(value.departureTime).getTime()
  ) {
    errors.departureTime = "Departure time cannot be earlier than arrival time.";
  }

  if (routeStart !== undefined && stopStart !== undefined && stopStart < routeStart) {
    errors.arrivalTime = "Stop time cannot be before origin departure.";
  }

  if (routeEnd !== undefined && stopEnd !== undefined && stopEnd > routeEnd) {
    errors.departureTime = "Stop time cannot be after destination arrival.";
  }

  if (!errors.arrivalTime && !errors.departureTime && stopStart !== undefined && stopEnd !== undefined) {
    const sortedStops = [...otherStops, value]
      .map((stop, index) => ({
        index,
        start: getStopStart(stop),
        end: getStopEnd(stop),
      }))
      .filter((stop): stop is { index: number; start: number; end: number } => stop.start !== undefined && stop.end !== undefined)
      .sort((first, second) => first.start - second.start);
    const currentIndex = sortedStops.findIndex((stop) => stop.index === otherStops.length);
    const previousStop = currentIndex > 0 ? sortedStops[currentIndex - 1] : undefined;
    const nextStop = currentIndex >= 0 ? sortedStops[currentIndex + 1] : undefined;

    if (previousStop && previousStop.end > stopStart) {
      errors.arrivalTime = "Stop time overlaps the previous stop.";
    }

    if (nextStop && stopEnd > nextStop.start) {
      errors.departureTime = "Stop time overlaps the next stop.";
    }
  }

  return errors;
}

export function RouteStopEditor({
  value,
  blockedDestinations,
  routeStartTime,
  routeEndTime,
  previewOrigin,
  previewDestination,
  previewOriginDepartureTime,
  previewDestinationArrivalTime,
  previewStops,
  activeStopIndex,
  otherStops,
  onSave,
  onDelete,
  onClose,
}: {
  value?: RouteStopValue;
  blockedDestinations: readonly string[];
  routeStartTime: string;
  routeEndTime: string;
  previewOrigin: string;
  previewDestination: string;
  previewOriginDepartureTime: string;
  previewDestinationArrivalTime: string;
  previewStops: RoutePreviewStop[];
  activeStopIndex?: number | null;
  otherStops: readonly StopTimeWindow[];
  onSave: (value: RouteStopValue) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<RouteStopValue>(value ?? emptyStop);
  const [errors, setErrors] = useState<Partial<Record<keyof RouteStopValue, string>>>({});

  function handleSave() {
    const nextErrors = validateStop(draft, blockedDestinations, routeStartTime, routeEndTime, otherStops);

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      destination: draft.destination.trim(),
      arrivalTime: draft.arrivalTime,
      departureTime: draft.departureTime,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div aria-modal="true" role="dialog" className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">{value ? "Edit stop" : "Add stop"}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Add an intermediate city between origin and final destination.</p>
        </div>
        <div className="mt-5">
          <RoutePreview
            origin={previewOrigin}
            destination={previewDestination}
            originDepartureTime={previewOriginDepartureTime}
            destinationArrivalTime={previewDestinationArrivalTime}
            stops={previewStops}
            activeStopIndex={activeStopIndex}
          />
        </div>
        <div className="mt-6 space-y-4">
          <FormField label="Stop destination" htmlFor="routeStopDestination" error={errors.destination} required>
            <PakistanCitySelect
              id="routeStopDestination"
              value={draft.destination}
              onChange={(destination) => setDraft((current) => ({ ...current, destination }))}
              placeholder="Select stop city"
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Arrival Time" htmlFor="routeStopArrivalTime" error={errors.arrivalTime}>
              <DateInput
                id="routeStopArrivalTime"
                type="datetime-local"
                value={draft.arrivalTime}
                onChange={(event) => setDraft((current) => ({ ...current, arrivalTime: event.target.value }))}
              />
            </FormField>
            <FormField label="Departure Time" htmlFor="routeStopDepartureTime" error={errors.departureTime}>
              <DateInput
                id="routeStopDepartureTime"
                type="datetime-local"
                value={draft.departureTime}
                onChange={(event) => setDraft((current) => ({ ...current, departureTime: event.target.value }))}
              />
            </FormField>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {onDelete ? (
              <Button type="button" variant="secondary" onClick={onDelete}>
                Delete stop
              </Button>
            ) : null}
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
