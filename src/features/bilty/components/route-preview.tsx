"use client";

import { useState } from "react";

import type { BiltyRoute } from "@/features/bilty/types";
import { cn } from "@/lib/utils/cn";

export type RoutePreviewStop = Pick<BiltyRoute, "destination" | "arrivalTime" | "departureTime">;

function formatTime(value?: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

const nodeColors = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-cyan-500",
  "bg-violet-600",
  "bg-teal-500",
  "bg-amber-500",
] as const;

export function RoutePreview({
  origin,
  destination,
  stops,
  originDepartureTime,
  destinationArrivalTime,
  activeStopIndex,
  onStopClick,
  onStopMove,
}: {
  origin?: string | null;
  destination?: string | null;
  stops: RoutePreviewStop[];
  originDepartureTime?: string | null;
  destinationArrivalTime?: string | null;
  activeStopIndex?: number | null;
  onStopClick?: (index: number) => void;
  onStopMove?: (fromIndex: number, toIndex: number) => void;
}) {
  const [draggedStopIndex, setDraggedStopIndex] = useState<number | null>(null);
  const routeNodes = [
    {
      label: "Origin",
      destination: origin || "Origin",
      kind: "origin" as const,
      stopIndex: null,
      times: [
        { label: "Departure", value: formatTime(originDepartureTime) },
      ],
    },
    ...stops.map((stop, index) => ({
      label: `Stop ${index + 1}`,
      destination: stop.destination || "Stop destination",
      kind: "stop" as const,
      stopIndex: index,
      times: [
        { label: "Arrival", value: formatTime(stop.arrivalTime) },
        { label: "Departure", value: formatTime(stop.departureTime) },
      ],
    })),
    {
      label: "Destination",
      destination: destination || "Destination",
      kind: "destination" as const,
      stopIndex: null,
      times: [
        { label: "Arrival", value: formatTime(destinationArrivalTime) },
      ],
    },
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white px-4 py-5">
      <div className="min-w-[640px]">
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${routeNodes.length}, minmax(120px, 1fr))` }}>
          <div className="absolute left-[60px] right-[60px] top-5 h-px bg-[var(--color-border)]" />
        {routeNodes.map((node, index) => {
            const color = nodeColors[index % nodeColors.length];
            const isInteractiveStop = node.kind === "stop" && node.stopIndex !== null && Boolean(onStopClick);
            const isActiveStop = node.kind === "stop" && node.stopIndex === activeStopIndex;
            const visibleTimes = node.times.filter((time) => time.value);
            const circle = (
              <span
                className={cn(
                  "relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-lg ring-4 ring-white",
                  color,
                  isActiveStop && "scale-110 ring-amber-300 shadow-amber-200",
                  draggedStopIndex === node.stopIndex && "opacity-60",
                )}
              >
                {node.kind === "origin" ? "O" : node.kind === "destination" ? "D" : node.stopIndex + 1}
              </span>
            );

          return (
              <div
              key={`${node.label}-${node.destination}-${index}`}
                className="relative flex flex-col items-center text-center"
                onDragOver={(event) => {
                  if (node.kind === "stop" && onStopMove) {
                    event.preventDefault();
                  }
                }}
                onDrop={() => {
                  if (draggedStopIndex !== null && node.kind === "stop" && node.stopIndex !== null && draggedStopIndex !== node.stopIndex) {
                    onStopMove?.(draggedStopIndex, node.stopIndex);
                  }

                  setDraggedStopIndex(null);
                }}
            >
                {isInteractiveStop ? (
                  <button
                    type="button"
                    className="cursor-grab rounded-full outline-none transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/35 active:cursor-grabbing"
                    draggable={Boolean(onStopMove)}
                    onClick={() => onStopClick?.(node.stopIndex ?? 0)}
                    onDragStart={() => setDraggedStopIndex(node.stopIndex)}
                    onDragEnd={() => setDraggedStopIndex(null)}
                    title="Edit stop"
                  >
                    {circle}
                  </button>
                ) : (
                  circle
                )}
                <p className="mt-3 max-w-[120px] truncate text-sm font-semibold text-slate-950">{node.destination}</p>
                {visibleTimes.length ? (
                  <div className="mt-2 space-y-1 text-xs text-slate-700">
                    {visibleTimes.map((time) => (
                      <p key={time.label}>
                        <span className="block text-slate-500">{time.label}</span>
                        <span className="font-medium text-slate-900">{time.value}</span>
                      </p>
                    ))}
                  </div>
                ) : null}
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
