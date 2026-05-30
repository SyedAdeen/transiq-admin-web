"use client";

import { SearchableSelect } from "@/components/forms/searchable-select";
import { getPakistanCityOptions } from "@/features/bilty/utils/pakistan-cities";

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
  return (
    <SearchableSelect
      id={id}
      value={value}
      onChange={onChange}
      options={pakistanCityOptions}
      placeholder={placeholder}
      searchPlaceholder="Search city"
      emptyMessage="No city found."
      disabled={disabled}
    />
  );
}
