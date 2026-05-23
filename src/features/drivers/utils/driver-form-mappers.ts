import type {
  Driver,
  DriverBloodGroup,
  DriverEmergencyRelation,
  DriverGender,
  DriverPayload,
  DriverStatus,
} from "@/features/drivers/types";
import type { DriverFormValues } from "@/features/drivers/schemas/driver-schema";
import { formatCnic, formatPakPhoneNumber, stripPakPhoneNumber } from "@/lib/utils/format";

export const genderOptions: ReadonlyArray<{ value: DriverGender; label: string }> = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

export const emergencyRelationOptions: ReadonlyArray<{ value: DriverEmergencyRelation; label: string }> = [
  { value: "FATHER", label: "Father" },
  { value: "MOTHER", label: "Mother" },
  { value: "BROTHER", label: "Brother" },
  { value: "SISTER", label: "Sister" },
  { value: "SON", label: "Son" },
  { value: "DAUGHTER", label: "Daughter" },
  { value: "RELATIVE", label: "Relative" },
  { value: "FRIEND", label: "Friend" },
  { value: "OTHER", label: "Other" },
];

export const bloodGroupOptions = [
  { value: "A+", label: "A+" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B-", label: "B-" },
  { value: "AB+", label: "AB+" },
  { value: "AB-", label: "AB-" },
  { value: "O+", label: "O+" },
  { value: "O-", label: "O-" },
] as const;

export const approvedVehicleTypeOptions = [
  { value: "Motorcycle", label: "Motorcycle" },
  { value: "Motor Car / Jeep", label: "Motor Car / Jeep" },
  { value: "LTV", label: "LTV" },
  { value: "HTV", label: "HTV" },
  { value: "PSV", label: "PSV" },
] as const;

type ApprovedVehicleTypeOption = (typeof approvedVehicleTypeOptions)[number]["value"];

function isApprovedVehicleTypeOption(value: string): value is ApprovedVehicleTypeOption {
  return approvedVehicleTypeOptions.some((option) => option.value === value);
}

export const licensingAuthorityOptions = [
  "Punjab Traffic Police / DLIMS Punjab",
  "Sindh Police / Driving License Sindh",
  "Khyber Pakhtunkhwa Traffic Police",
  "Balochistan Traffic Police",
  "Islamabad Traffic Police / ICT Police",
  "National Highways & Motorway Police",
  "Gilgit-Baltistan Police",
  "AJK Police",
  "Other",
] as const;

export const driverStatusOptions: ReadonlyArray<{ value: DriverStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
  { value: "terminated", label: "Terminated" },
];

export const pakistanProvinceCityOptions = [
  {
    province: "Punjab",
    cities: [
      "Lahore",
      "Faisalabad",
      "Rawalpindi",
      "Multan",
      "Gujranwala",
      "Sialkot",
      "Bahawalpur",
      "Sargodha",
      "Sheikhupura",
      "Rahim Yar Khan",
    ],
  },
  {
    province: "Sindh",
    cities: [
      "Karachi",
      "Hyderabad",
      "Sukkur",
      "Larkana",
      "Nawabshah",
      "Mirpur Khas",
      "Jacobabad",
      "Shikarpur",
      "Thatta",
      "Dadu",
    ],
  },
  {
    province: "Khyber Pakhtunkhwa",
    cities: [
      "Peshawar",
      "Mardan",
      "Abbottabad",
      "Mingora",
      "Kohat",
      "Dera Ismail Khan",
      "Bannu",
      "Swabi",
      "Nowshera",
      "Mansehra",
    ],
  },
  {
    province: "Balochistan",
    cities: ["Quetta", "Gwadar", "Turbat", "Khuzdar", "Chaman", "Sibi", "Zhob", "Loralai", "Hub", "Kalat"],
  },
  {
    province: "Islamabad Capital Territory",
    cities: ["Islamabad"],
  },
  {
    province: "Gilgit-Baltistan",
    cities: ["Gilgit", "Skardu", "Hunza", "Chilas", "Ghizer", "Astore", "Ghanche", "Shigar"],
  },
  {
    province: "Azad Jammu and Kashmir",
    cities: ["Muzaffarabad", "Mirpur", "Kotli", "Bhimber", "Rawalakot", "Bagh", "Neelum", "Hattian Bala"],
  },
] as const;

const bloodGroupToApiMap: Record<(typeof bloodGroupOptions)[number]["value"], DriverBloodGroup> = {
  "A+": "A_POS",
  "A-": "A_NEG",
  "B+": "B_POS",
  "B-": "B_NEG",
  "AB+": "AB_POS",
  "AB-": "AB_NEG",
  "O+": "O_POS",
  "O-": "O_NEG",
};

const bloodGroupFromApiMap: Record<DriverBloodGroup, (typeof bloodGroupOptions)[number]["value"]> = {
  A_POS: "A+",
  A_NEG: "A-",
  B_POS: "B+",
  B_NEG: "B-",
  AB_POS: "AB+",
  AB_NEG: "AB-",
  O_POS: "O+",
  O_NEG: "O-",
};

function toDateInputValue(value?: string | null) {
  if (!value) {
    return "";
  }

  const directMatch = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];

  if (directMatch) {
    return directMatch;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

function toIsoDateString(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

function normalizeHeightValue(value?: string | null) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return "";
  }

  const [feet = "", inches = "0"] = trimmed.split(".");

  return `${feet}.${Number(inches || "0")}`;
}

function optionalNullableString(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed || null;
}

export function mapDriverToFormValues(driver?: Driver): Partial<DriverFormValues> | undefined {
  if (!driver) {
    return undefined;
  }

  return {
    name: driver.name ?? "",
    fatherName: driver.fatherName ?? "",
    cnic: formatCnic(driver.cnic),
    phoneNumber: formatPakPhoneNumber(driver.phoneNumber),
    licenseNumber: driver.licenseNumber ?? "",
    idCardFrontImage: driver.idCardFrontImage ?? "",
    idCardBackImage: driver.idCardBackImage ?? "",
    latestPicture: driver.latestPicture ?? "",
    gender: driver.gender ?? undefined,
    dateOfBirth: toDateInputValue(driver.dateOfBirth),
    idIssueDate: toDateInputValue(driver.idIssueDate),
    idExpiryDate: toDateInputValue(driver.idExpiryDate),
    currentAddress: driver.currentAddress ?? "",
    permanentAddress: driver.permanentAddress ?? "",
    city: driver.city ?? "",
    province: driver.province ?? "",
    emergencyContactNumber: formatPakPhoneNumber(driver.emergencyContactNumber),
    emergencyRelation: driver.emergencyRelation ?? undefined,
    emergencyContactName: driver.emergencyContactName ?? "",
    licenseFrontImage: driver.licenseFrontImage ?? "",
    licenseBackImage: driver.licenseBackImage ?? "",
    height: normalizeHeightValue(driver.height),
    bloodGroup: driver.bloodGroup ? bloodGroupFromApiMap[driver.bloodGroup] : undefined,
    licenseIssueDate: toDateInputValue(driver.licenseIssueDate),
    licenseExpiryDate: toDateInputValue(driver.licenseExpiryDate),
    licensingAuthority: driver.licensingAuthority ?? "",
    approvedVehicleTypes: (driver.approvedVehicleTypes ?? []).filter(isApprovedVehicleTypeOption),
    companyCode: driver.companyCode ?? "",
    employeeCode: driver.employeeCode ?? "",
    status: driver.status ?? "active",
    remarks: driver.remarks ?? "",
  };
}

export function mapDriverFormValuesToPayload(values: DriverFormValues): DriverPayload {
  return {
    ...values,
    cnic: values.cnic.replace(/\D/g, ""),
    phoneNumber: stripPakPhoneNumber(values.phoneNumber),
    dateOfBirth: toIsoDateString(values.dateOfBirth),
    idIssueDate: toIsoDateString(values.idIssueDate),
    idExpiryDate: toIsoDateString(values.idExpiryDate),
    emergencyRelation: values.emergencyRelation,
    emergencyContactNumber: stripPakPhoneNumber(values.emergencyContactNumber),
    bloodGroup: bloodGroupToApiMap[values.bloodGroup],
    height: normalizeHeightValue(values.height),
    licenseIssueDate: toIsoDateString(values.licenseIssueDate),
    licenseExpiryDate: toIsoDateString(values.licenseExpiryDate),
    approvedVehicleTypes: values.approvedVehicleTypes.map((value) => value.toString()),
    companyCode: optionalNullableString(values.companyCode),
    employeeCode: optionalNullableString(values.employeeCode),
    status: values.status || "active",
    remarks: values.status === "terminated" || values.status === "suspended" ? optionalNullableString(values.remarks) : null,
  };
}
