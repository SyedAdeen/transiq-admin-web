"use client";

import { useMemo, useState } from "react";
import type { FieldErrors, UseFieldArrayReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { RoutePreview } from "@/features/bilty/components/route-preview";
import { RouteStopEditor } from "@/features/bilty/components/route-stop-editor";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";

type RouteStopValue = BiltyFormValues["routeRows"][number];

function getTime(value: string) {
  return value ? new Date(value).getTime() : undefined;
}

function getStopSortTime(stop: RouteStopValue) {
  return getTime(stop.arrivalTime) ?? getTime(stop.departureTime) ?? Number.POSITIVE_INFINITY;
}

function sortStopsByTime(stops: RouteStopValue[]) {
  return stops
    .map((stop, index) => ({ stop, index }))
    .sort((first, second) => {
      const timeDifference = getStopSortTime(first.stop) - getStopSortTime(second.stop);
      return timeDifference || first.index - second.index;
    })
    .map(({ stop }) => stop);
}

export function RouteBuilder({
  origin,
  destination,
  originDepartureTime,
  destinationArrivalTime,
  routeRows,
  fieldArray,
  errors,
}: {
  origin: string;
  destination: string;
  originDepartureTime: string;
  destinationArrivalTime: string;
  routeRows: RouteStopValue[];
  fieldArray: UseFieldArrayReturn<BiltyFormValues, "routeRows", "id">;
  errors?: FieldErrors<BiltyFormValues>["routeRows"];
}) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const editingStop = editingIndex === null ? undefined : routeRows[editingIndex];
  const canAddStop = Boolean(origin.trim() && destination.trim());
  const blockedDestinations = useMemo(
    () =>
      [
        origin,
        destination,
        ...routeRows.map((row, index) => (index === editingIndex ? "" : row.destination)),
      ].filter(Boolean),
    [destination, editingIndex, origin, routeRows],
  );

  function openAddStop() {
    if (!canAddStop) {
      return;
    }

    setEditingIndex(null);
    setEditorOpen(true);
  }

  function openEditStop(index: number) {
    setEditingIndex(index);
    setEditorOpen(true);
  }

  function handleSave(stop: RouteStopValue) {
    if (editingIndex === null) {
      fieldArray.replace(sortStopsByTime([...routeRows, stop]));
    } else {
      const nextRows = [...routeRows];
      nextRows[editingIndex] = stop;
      fieldArray.replace(sortStopsByTime(nextRows));
    }

    setEditorOpen(false);
    setEditingIndex(null);
  }

  function handleDelete() {
    if (editingIndex !== null) {
      fieldArray.remove(editingIndex);
    }

    setEditorOpen(false);
    setEditingIndex(null);
  }

  function swapStopDestinations(fromIndex: number, toIndex: number) {
    const nextRows = routeRows.map((row) => ({ ...row }));
    const fromDestination = nextRows[fromIndex]?.destination;

    if (fromDestination === undefined || !nextRows[toIndex]) {
      return;
    }

    nextRows[fromIndex].destination = nextRows[toIndex].destination;
    nextRows[toIndex].destination = fromDestination;
    fieldArray.replace(nextRows);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Route stops</h3>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="h-9 px-3 py-0"
          onClick={openAddStop}
          disabled={!canAddStop}
          title={canAddStop ? undefined : "Select origin and destination first"}
        >
          Add Stop
        </Button>
      </div>
      {!canAddStop ? <p className="text-xs text-slate-500">Select origin and destination before adding route stops.</p> : null}
      <RoutePreview
        origin={origin}
        destination={destination}
        originDepartureTime={originDepartureTime}
        destinationArrivalTime={destinationArrivalTime}
        stops={routeRows}
        onStopClick={openEditStop}
        onStopMove={swapStopDestinations}
      />
      {Array.isArray(errors) && errors.length ? (
        <div className="space-y-1">
          {errors.map((error, index) => (
            <p key={index} className="text-xs text-rose-600">
              {error?.destination?.message ?? error?.arrivalTime?.message ?? error?.departureTime?.message ?? ""}
            </p>
          ))}
        </div>
      ) : null}
      {editorOpen ? (
        <RouteStopEditor
          key={`${editingIndex ?? "new"}-${routeRows.length}`}
          value={editingStop}
          blockedDestinations={blockedDestinations}
          routeStartTime={originDepartureTime}
          routeEndTime={destinationArrivalTime}
          previewOrigin={origin}
          previewDestination={destination}
          previewOriginDepartureTime={originDepartureTime}
          previewDestinationArrivalTime={destinationArrivalTime}
          previewStops={routeRows}
          activeStopIndex={editingIndex}
          otherStops={routeRows.filter((_, index) => index !== editingIndex)}
          onSave={handleSave}
          onDelete={editingIndex === null ? undefined : handleDelete}
          onClose={() => {
            setEditorOpen(false);
            setEditingIndex(null);
          }}
        />
      ) : null}
    </div>
  );
}
