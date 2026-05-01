import type {
  Driver,
  DriverBloodGroup,
  DriverEmergencyRelation,
  DriverGender,
  DriverPayload,
  DriverRelationType,
} from "@/features/drivers/types";
import type { DriverFormValues } from "@/features/drivers/schemas/driver-schema";
import { formatCnic, formatPakPhoneNumber } from "@/lib/utils/format";

export const genderOptions: ReadonlyArray<{ value: DriverGender; label: string }> = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

export const relationTypeOptions = [
  { value: "S/O", label: "S/O" },
  { value: "W/O", label: "W/O" },
  { value: "D/O", label: "D/O" },
] as const;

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
  { value: "Truck", label: "Truck" },
  { value: "Trailer", label: "Trailer" },
  { value: "Container", label: "Container" },
  { value: "Pickup", label: "Pickup" },
  { value: "Van", label: "Van" },
  { value: "Mazda", label: "Mazda" },
  { value: "Tanker", label: "Tanker" },
] as const;

const relationTypeToApiMap: Record<(typeof relationTypeOptions)[number]["value"], DriverRelationType> = {
  "S/O": "S_O",
  "W/O": "W_O",
  "D/O": "D_O",
};

const relationTypeFromApiMap: Record<DriverRelationType, (typeof relationTypeOptions)[number]["value"]> = {
  S_O: "S/O",
  W_O: "W/O",
  D_O: "D/O",
};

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
    relationType: driver.relationType ? relationTypeFromApiMap[driver.relationType] : undefined,
    dateOfBirth: toDateInputValue(driver.dateOfBirth),
    idIssueDate: toDateInputValue(driver.idIssueDate),
    idExpiryDate: toDateInputValue(driver.idExpiryDate),
    currentAddress: driver.currentAddress ?? "",
    permanentAddress: driver.permanentAddress ?? "",
    emergencyContactNumber: driver.emergencyContactNumber ?? "",
    emergencyRelation: driver.emergencyRelation ?? undefined,
    emergencyContactName: driver.emergencyContactName ?? "",
    licenseFrontImage: driver.licenseFrontImage ?? "",
    licenseBackImage: driver.licenseBackImage ?? "",
    height: driver.height ?? "",
    bloodGroup: driver.bloodGroup ? bloodGroupFromApiMap[driver.bloodGroup] : undefined,
    licenseIssueDate: toDateInputValue(driver.licenseIssueDate),
    licenseExpiryDate: toDateInputValue(driver.licenseExpiryDate),
    licensingAuthority: driver.licensingAuthority ?? "",
    approvedVehicleTypes: driver.approvedVehicleTypes ?? [],
  };
}

export function mapDriverFormValuesToPayload(values: DriverFormValues): DriverPayload {
  return {
    ...values,
    cnic: values.cnic.replace(/\D/g, ""),
    relationType: relationTypeToApiMap[values.relationType],
    dateOfBirth: toIsoDateString(values.dateOfBirth),
    idIssueDate: toIsoDateString(values.idIssueDate),
    idExpiryDate: toIsoDateString(values.idExpiryDate),
    emergencyRelation: values.emergencyRelation,
    bloodGroup: bloodGroupToApiMap[values.bloodGroup],
    licenseIssueDate: toIsoDateString(values.licenseIssueDate),
    licenseExpiryDate: toIsoDateString(values.licenseExpiryDate),
    approvedVehicleTypes: values.approvedVehicleTypes.map((value) => value.toString()),
  };
}
