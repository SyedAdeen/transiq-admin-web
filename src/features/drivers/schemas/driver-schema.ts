import { z } from "zod";

import { stripPakPhoneNumber } from "@/lib/utils/format";

const emergencyRelationValues = [
  "FATHER",
  "MOTHER",
  "BROTHER",
  "SISTER",
  "SON",
  "DAUGHTER",
  "RELATIVE",
  "FRIEND",
  "OTHER",
] as const;
const bloodGroupValues = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
const driverStatusValues = ["active", "inactive", "terminated", "suspended"] as const;
const approvedVehicleTypeValues = ["Motorcycle", "Motor Car / Jeep", "LTV", "HTV", "PSV"] as const;
const approvedVehicleTypeMinimumAges: Partial<Record<(typeof approvedVehicleTypeValues)[number], number>> = {
  Motorcycle: 18,
  "Motor Car / Jeep": 18,
  LTV: 21,
  HTV: 22,
  PSV: 22,
};

function isValidDateInput(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

function isOnOrBeforeToday(value: string) {
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const inputDate = new Date(`${value}T00:00:00.000Z`).getTime();

  return inputDate <= todayUtc;
}

function getTodayDateInput() {
  const today = new Date();
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())).toISOString().slice(0, 10);
}

function addYearsToDateInput(value: string, years: number) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCFullYear(date.getUTCFullYear() + years);

  return date.toISOString().slice(0, 10);
}

export const driverSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  fatherName: z.string().trim().min(1, "Father name is required."),
  cnic: z
    .string()
    .trim()
    .regex(/^\d{5}-\d{7}-\d$/, "CNIC must be in 12345-1234567-1 format.")
    .refine((value) => value.replace(/\D/g, "").length === 13, "CNIC must contain exactly 13 digits."),
  phoneNumber: z
    .string()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  licenseNumber: z.string().trim().min(1, "License number is required."),
  idCardFrontImage: z.string().trim().min(1, "ID card front image is required."),
  idCardBackImage: z.string().trim().min(1, "ID card back image is required."),
  latestPicture: z.string().trim().min(1, "Latest picture is required."),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], { message: "Gender is required." }),
  // relationType: z.enum(relationTypeValues, { message: "Relation type is required." }),
  dateOfBirth: z
    .string()
    .trim()
    .refine(isValidDateInput, "Date of birth is required.")
    .refine(isOnOrBeforeToday, "Date of birth cannot be later than today."),
  idIssueDate: z
    .string()
    .trim()
    .refine(isValidDateInput, "ID issue date is required.")
    .refine(isOnOrBeforeToday, "ID issue date cannot be later than today."),
  idExpiryDate: z.string().trim().refine(isValidDateInput, "ID expiry date is required."),
  currentAddress: z.string().trim().min(1, "Current address is required."),
  permanentAddress: z.string().trim().min(1, "Permanent address is required."),
  city: z.string().trim().min(1, "City is required."),
  province: z.string().trim().min(1, "Province is required."),
  emergencyContactNumber: z
    .string()
    .trim()
    .min(1, "Emergency contact number is required.")
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Emergency contact number must start with 03 and contain 11 digits."),
  emergencyRelation: z.enum(emergencyRelationValues, { message: "Emergency relation is required." }),
  emergencyContactName: z.string().trim().min(1, "Emergency contact name is required."),
  licenseFrontImage: z.string().trim().min(1, "License front image is required."),
  licenseBackImage: z.string().trim().min(1, "License back image is required."),
  height: z
    .string()
    .trim()
    .min(1, "Height is required.")
    .regex(/^(?:[1-9]|10)\.(?:[0-9]|1[01])$/, "Height must be selected in feet and inches."),
  bloodGroup: z.enum(bloodGroupValues, { message: "Blood group is required." }),
  licenseIssueDate: z
    .string()
    .trim()
    .refine(isValidDateInput, "License issue date is required.")
    .refine(isOnOrBeforeToday, "License issue date cannot be later than today."),
  licenseExpiryDate: z.string().trim().refine(isValidDateInput, "License expiry date is required."),
  licensingAuthority: z.string().trim().min(1, "Licensing authority is required."),
  approvedVehicleTypes: z.array(z.enum(approvedVehicleTypeValues)).min(1, "Select at least one approved vehicle type."),
  companyCode: z.string().trim(),
  employeeCode: z.string().trim(),
  status: z.enum(driverStatusValues, { message: "Status is required." }),
  remarks: z.string().trim(),
}).superRefine((values, context) => {
  if (isValidDateInput(values.idIssueDate) && isValidDateInput(values.idExpiryDate) && values.idIssueDate > values.idExpiryDate) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["idExpiryDate"],
      message: "ID expiry date cannot be earlier than ID issue date.",
    });
  }

  if (
    isValidDateInput(values.dateOfBirth) &&
    isValidDateInput(values.idIssueDate) &&
    values.idIssueDate < addYearsToDateInput(values.dateOfBirth, 18)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["idIssueDate"],
      message: "ID issue date must be at least 18 years after date of birth.",
    });
  }

  if (
    isValidDateInput(values.dateOfBirth) &&
    isValidDateInput(values.idExpiryDate) &&
    values.idExpiryDate < values.dateOfBirth
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["idExpiryDate"],
      message: "ID expiry date cannot be earlier than date of birth.",
    });
  }

  if (
    isValidDateInput(values.licenseIssueDate) &&
    isValidDateInput(values.licenseExpiryDate) &&
    values.licenseIssueDate > values.licenseExpiryDate
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["licenseExpiryDate"],
      message: "License expiry date cannot be earlier than license issue date.",
    });
  }

  if (
    isValidDateInput(values.dateOfBirth) &&
    isValidDateInput(values.licenseIssueDate) &&
    values.licenseIssueDate < addYearsToDateInput(values.dateOfBirth, 18)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["licenseIssueDate"],
      message: "License issue date must be at least 18 years after date of birth.",
    });
  }

  if (
    isValidDateInput(values.dateOfBirth) &&
    isValidDateInput(values.licenseExpiryDate) &&
    values.licenseExpiryDate < values.dateOfBirth
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["licenseExpiryDate"],
      message: "License expiry date cannot be earlier than date of birth.",
    });
  }

  if ((values.status === "terminated" || values.status === "suspended") && !values.remarks.trim()) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["remarks"],
      message: "Remarks are required for suspended or terminated drivers.",
    });
  }

  if (isValidDateInput(values.dateOfBirth) && isOnOrBeforeToday(values.dateOfBirth)) {
    const selectedMinimumAge = values.approvedVehicleTypes.reduce((minimumAge, vehicleType) => {
      return Math.max(minimumAge, approvedVehicleTypeMinimumAges[vehicleType] ?? 0);
    }, 0);

    if (selectedMinimumAge > 0 && addYearsToDateInput(values.dateOfBirth, selectedMinimumAge) > getTodayDateInput()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["approvedVehicleTypes"],
        message: `Driver must be at least ${selectedMinimumAge} years old for the selected approved vehicle type.`,
      });
    }
  }
});

export type DriverFormValues = z.infer<typeof driverSchema>;
