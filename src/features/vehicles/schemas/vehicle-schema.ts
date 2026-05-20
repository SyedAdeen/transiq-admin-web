import { z } from "zod";

function isValidDateInput(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

function isFile(value: unknown): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

const requiredString = (label: string) => z.string().trim().min(1, `${label} is required.`);

const requiredDate = (label: string) => z.string().trim().refine(isValidDateInput, `${label} is required.`);

const requiredPositiveInteger = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, "Only numbers are allowed.")
    .refine((value) => Number(value) > 0, `${label} must be a positive integer.`);

const registrationCardImage = (label: string) =>
  z.custom<File | string>(
    (value) => isFile(value) || (typeof value === "string" && value.trim().length > 0),
    `${label} is required.`,
  );

export const vehicleSchema = z.object({
  vehicleNumber: z.string().trim().min(1, "Vehicle number is required."),
  type: z.string().trim().min(1, "Vehicle type is required."),
  driverId: z.string().optional(),
  registrationCardFront: registrationCardImage("Registration card front image"),
  registrationCardBack: registrationCardImage("Registration card back image"),
  ownerName: requiredString("Owner name"),
  fatherHusbandName: requiredString("Father/husband name"),
  cnic: z
    .string()
    .trim()
    .regex(/^\d{5}-\d{7}-\d$/, "CNIC must be in 12345-1234567-1 format.")
    .refine((value) => value.replace(/\D/g, "").length === 13, "CNIC must contain exactly 13 digits."),
  engineNumber: requiredString("Engine number"),
  chassisNumber: requiredString("Chassis number"),
  importPurchaseDate: requiredDate("Import/purchase date"),
  registrationDate: requiredDate("Registration date"),
  make: requiredString("Make"),
  seatingCapacity: requiredPositiveInteger("Seating capacity"),
  makerName: requiredString("Maker name").max(30, "Maker name must be 30 characters or fewer."),
  horsePowerCc: requiredPositiveInteger("Horse power/CC"),
  bodyType: requiredString("Body type"),
  manufacturingYear: requiredPositiveInteger("Manufacturing year"),
  color: requiredString("Color"),
  fuelCapacity: requiredPositiveInteger("Fuel capacity"),
  taxPaidLifetime: z.boolean(),
  taxPaidUpTo: z.string().trim(),
}).superRefine((values, context) => {
  if (!values.taxPaidLifetime && !isValidDateInput(values.taxPaidUpTo)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["taxPaidUpTo"],
      message: "Tax paid up to is required.",
    });
  }
});

export const assignDriverSchema = z.object({
  driverId: z.string().min(1, "Please select a driver."),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
export type AssignDriverFormValues = z.infer<typeof assignDriverSchema>;
