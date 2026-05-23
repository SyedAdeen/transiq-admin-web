import { z } from "zod";

import { stripPakPhoneNumber } from "@/lib/utils/format";

const currencyValues = ["PKR", "USD", "EUR"] as const;
const factorValues = ["KG", "TON", "LITRE", "PIECE", "BAG", "BOX"] as const;

function isValidDateInput(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

function isValidDateTimeInput(value: string) {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}

function requiredPositiveNumber(message: string) {
  return z
    .string()
    .trim()
    .min(1, message)
    .regex(/^\d+$/, "Only numbers are allowed.")
    .refine((value) => !Number.isNaN(Number(value)) && Number(value) > 0, message);
}

function optionalPositiveNumber() {
  return z
    .string()
    .trim()
    .refine((value) => !value || /^\d+(?:\.\d+)?$/.test(value), "Only numbers are allowed.")
    .refine((value) => !value || (!Number.isNaN(Number(value)) && Number(value) > 0), "Value must be a positive number.");
}

function optionalDateInput(message: string) {
  return z.string().trim().refine((value) => !value || isValidDateInput(value), message);
}

export const biltySchema = z.object({
  date: z.string().trim().refine(isValidDateInput, "Date is required."),
  biltyNumber: z.string().trim().regex(/^EB-\d{4}-\d{4}$/, "Bilty number must be in EB-YYYY-XXXX format."),
  vehicleId: z.string().min(1, "Vehicle is required."),
  driverId: z.string().min(1, "Driver is required."),
  origin: z.string().trim().min(1, "Origin is required."),
  destination: z.string().trim().min(1, "Destination is required."),
  route: z.string().trim(),
  senderName: z.string().trim().min(1, "Sender name is required."),
  senderPhoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  receiverName: z.string().trim().min(1, "Receiver name is required."),
  receiverPhoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  serialNumber: z.string().trim().refine((value) => !value || /^\d+$/.test(value), "Only numbers are allowed."),
  particular: z.string().trim(),
  factor: z
    .string()
    .trim()
    .refine((value) => factorValues.includes(value as (typeof factorValues)[number]), "Factor is required."),
  quantity: requiredPositiveNumber("Quantity is required."),
  weightTotal: optionalPositiveNumber(),
  totalFare: requiredPositiveNumber("Total fare is required."),
  advanceReceived: optionalPositiveNumber(),
  balanceReceivable: optionalPositiveNumber(),
  currency: z.enum(currencyValues, { message: "Currency is required." }),
  issueDateTime: z.string().trim().refine(isValidDateTimeInput, "Issue date & time is required."),
  issuedBy: z.string().trim().min(1, "Issued by is required."),
  departureDateTime: z.string().trim().refine(isValidDateTimeInput, "Departure date & time is required."),
  arrivalDateTime: z.string().trim().refine(isValidDateTimeInput, "Arrival date & time is required."),
  containerTypeId: z.string().trim(),
  containerNumber: z
    .string()
    .trim()
    .refine((value) => !value || value.length === 11, "Container number must be exactly 11 characters."),
  isoCode: z.string().trim().refine((value) => !value || value.length === 4, "ISO code must be exactly 4 characters."),
  containerSealNumber: z.string().trim(),
  containerTareWeight: optionalPositiveNumber(),
  containerMaxGrossWeight: optionalPositiveNumber(),
  containerPayload: optionalPositiveNumber(),
  containerCubicCapacity: optionalPositiveNumber(),
  tankerTypeId: z.string().trim(),
  tankCapacityLiters: optionalPositiveNumber(),
  compartmentsCount: optionalPositiveNumber(),
  compartmentDetails: z.string().trim(),
  materialType: z.string().trim(),
  tankerSealNumber: z.string().trim(),
  calibrationCertificateNumber: z.string().trim(),
  pressureTestCertificateNumber: z.string().trim(),
  hazardousGoodsPermitNumber: z.string().trim(),
  calibrationExpiryDate: optionalDateInput("Calibration expiry date must be valid."),
  pressureTestExpiryDate: optionalDateInput("Pressure test expiry date must be valid."),
  lastCleaningDate: optionalDateInput("Last cleaning date must be valid."),
  hazardousGoodsPermitExpiry: optionalDateInput("Hazardous goods permit expiry must be valid."),
  trailerTypeId: z.string().trim(),
  trailerRegistrationNumber: z.string().trim(),
  trailerChassisNumber: z.string().trim(),
  trailerAxleConfiguration: z.string().trim(),
  axleCount: optionalPositiveNumber(),
  trailerLength: optionalPositiveNumber(),
  trailerTareWeight: optionalPositiveNumber(),
  trailerMaxGrossWeight: optionalPositiveNumber(),
  payloadCapacity: optionalPositiveNumber(),
  truckBodyTypeId: z.string().trim(),
  truckAxleConfiguration: z.string().trim(),
  permitNumber: z.string().trim(),
  loadCapacity: optionalPositiveNumber(),
  bodyLength: optionalPositiveNumber(),
  bodyWidth: optionalPositiveNumber(),
  bodyHeight: optionalPositiveNumber(),
  truckIsCovered: z.boolean(),
  permitExpiryDate: optionalDateInput("Permit expiry date must be valid."),
  pickupVanTypeId: z.string().trim(),
  pickupVanLoadCapacity: optionalPositiveNumber(),
  cargoLength: optionalPositiveNumber(),
  cargoWidth: optionalPositiveNumber(),
  cargoHeight: optionalPositiveNumber(),
  pickupVanIsCovered: z.boolean(),
}).superRefine((values, context) => {
  if (
    isValidDateTimeInput(values.issueDateTime) &&
    isValidDateTimeInput(values.departureDateTime) &&
    new Date(values.departureDateTime).getTime() < new Date(values.issueDateTime).getTime()
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["departureDateTime"],
      message: "Departure date & time cannot be earlier than issue date & time.",
    });
  }

  if (
    isValidDateTimeInput(values.departureDateTime) &&
    isValidDateTimeInput(values.arrivalDateTime) &&
    new Date(values.arrivalDateTime).getTime() <= new Date(values.departureDateTime).getTime()
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["arrivalDateTime"],
      message: "Arrival date & time must be later than departure date & time.",
    });
  }

  if (values.compartmentDetails) {
    try {
      JSON.parse(values.compartmentDetails);
    } catch {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["compartmentDetails"],
        message: "Compartment details must be valid JSON.",
      });
    }
  }
});

export const biltyStatusSchema = z.object({
  status: z.string().trim().min(1, "Status is required."),
});

export type BiltyFormValues = z.infer<typeof biltySchema>;
export type BiltyStatusFormValues = z.infer<typeof biltyStatusSchema>;
