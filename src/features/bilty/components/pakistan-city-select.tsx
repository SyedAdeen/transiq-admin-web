"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { getPakistanCityOptions } from "@/features/bilty/utils/pakistan-cities";
import { cn } from "@/lib/utils/cn";

const pakistanCityOptions = getPakistanCityOptions();

export function PakistanCitySelect({
  id,
  value,
  onChange,
  placeholder = "Select city",
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const filteredOptions = useMemo(() => {
    const query = value.trim().toLowerCase();

    if (!query) {
      return pakistanCityOptions;
    }

    return pakistanCityOptions.filter((option) => option.label.toLowerCase().includes(query));
  }, [value]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <Input
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={id ? `${id}-options` : undefined}
      />
      {open && !disabled ? (
        <div
          id={id ? `${id}-options` : undefined}
          role="listbox"
          className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-white p-2 shadow-[0_18px_40px_-28px_rgba(15,44,26,0.35)]"
        >
          {filteredOptions.length ? (
            filteredOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={cn(
                  "w-full rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-50",
                  option.value === value && "bg-[var(--color-primary)]/10 text-[var(--color-primary)]",
                )}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                {option.label}
              </button>
            ))
          ) : (
            <p className="px-3 py-2 text-sm text-slate-500">No city found.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
