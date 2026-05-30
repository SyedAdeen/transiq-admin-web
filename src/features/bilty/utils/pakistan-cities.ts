import { pakistanProvinceCityOptions } from "@/features/drivers/utils/driver-form-mappers";

export type CityOption = {
  label: string;
  value: string;
};

export function getPakistanCityOptions(): CityOption[] {
  const cities = pakistanProvinceCityOptions.flatMap((option) => option.cities);
  const uniqueCities = Array.from(new Set(cities)).sort((first, second) => first.localeCompare(second));

  return uniqueCities.map((city) => ({ label: city, value: city }));
}
