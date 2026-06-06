import { pakistanProvinceCityOptions } from "@/features/drivers/utils/driver-form-mappers";

export const BUSINESS_TYPE_OPTIONS = [
  { value: "Sole Proprietor", label: "Sole Proprietor" },
  { value: "Partnership", label: "Partnership" },
  { value: "Private Limited Company", label: "Private Limited Company" },
  { value: "Public Limited Company", label: "Public Limited Company" },
  { value: "Other", label: "Other" },
] as const;

type SelectOption = {
  value: string;
  label: string;
};

export const PROVINCE_OPTIONS = pakistanProvinceCityOptions.map((option) => ({
  value: option.province,
  label: option.province,
})) satisfies SelectOption[];

export const CITY_OPTIONS_BY_PROVINCE = Object.fromEntries(
  pakistanProvinceCityOptions.map((option) => [
    option.province,
    [...option.cities]
      .sort((first, second) => first.localeCompare(second))
      .map((city) => ({ value: city, label: city })),
  ]),
) as Record<(typeof pakistanProvinceCityOptions)[number]["province"], SelectOption[]>;

export type ProvinceValue = keyof typeof CITY_OPTIONS_BY_PROVINCE;
