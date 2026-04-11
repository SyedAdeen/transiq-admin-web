export const BUSINESS_TYPE_OPTIONS = [
  { value: "Sole Proprietor", label: "Sole Proprietor" },
  { value: "Partnership", label: "Partnership" },
  { value: "Private Limited Company", label: "Private Limited Company" },
  { value: "Public Limited Company", label: "Public Limited Company" },
  { value: "Other", label: "Other" },
] as const;

export const PROVINCE_OPTIONS = [
  { value: "Punjab", label: "Punjab" },
  { value: "Sindh", label: "Sindh" },
  { value: "Balochistan", label: "Balochistan" },
  { value: "KPK", label: "KPK" },
] as const;

export const CITY_OPTIONS_BY_PROVINCE = {
  Punjab: [
    { value: "Lahore", label: "Lahore" },
    { value: "Faisalabad", label: "Faisalabad" },
    { value: "Rawalpindi", label: "Rawalpindi" },
  ],
  Sindh: [
    { value: "Karachi", label: "Karachi" },
    { value: "Hyderabad", label: "Hyderabad" },
  ],
  KPK: [
    { value: "Peshawar", label: "Peshawar" },
    { value: "Abbottabad", label: "Abbottabad" },
  ],
  Balochistan: [{ value: "Quetta", label: "Quetta" }],
} as const;

export type ProvinceValue = keyof typeof CITY_OPTIONS_BY_PROVINCE;
