import { z } from "zod";

import { stripPakPhoneNumber } from "@/lib/utils/format";

const currencyValues = ["PKR", "USD", "EUR"] as const;
const factorValues = ["KG", "TON", "GRAM", "LITRE", "LB", "OZ", "MAUND"] as const;
const goodsUnitValues = ["box", "roll", "bales", "bottles", "pieces"] as const;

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

function optionalNonNegativeNumber() {
  return z
    .string()
    .trim()
    .refine((value) => !value || /^\d+(?:\.\d+)?$/.test(value), "Only numbers are allowed.")
    .refine((value) => !value || (!Number.isNaN(Number(value)) && Number(value) >= 0), "Value cannot be negative.");
}

const goodsRowSchema = z.object({
  srNo: z.string().trim().refine((value) => !value || /^\d+$/.test(value), "Only numbers are allowed."),
  particular: z.string().trim().min(1, "Particular is required."),
  factor: z
    .string()
    .trim()
    .refine((value) => factorValues.includes(value as (typeof factorValues)[number]), "Factor is required."),
  unit: z
    .string()
    .trim()
    .refine((value) => goodsUnitValues.includes(value as (typeof goodsUnitValues)[number]), "Unit is required."),
  totalUnit: requiredPositiveNumber("Total unit is required."),
  weight: optionalNonNegativeNumber(),
  totalQtyDestination: z.string().trim().min(1, "Total qty destination is required."),
  totalFare: requiredPositiveNumber("Total fare is required."),
  advanceReceived: optionalNonNegativeNumber(),
  balanceRemaining: z.string().trim(),
});

const routeRowSchema = z.object({
  destination: z.string().trim(),
});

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
  status: z.string().trim(),
  senderName: z.string().trim().min(1, "Sender name is required."),
  senderAddress: z.string().trim().min(1, "Sender address is required."),
  senderContactPerson: z.string().trim().min(1, "Sender contact person is required."),
  senderPhoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  receiverName: z.string().trim().min(1, "Receiver name is required."),
  receiverAddress: z.string().trim().min(1, "Receiver address is required."),
  receiverContactPerson: z.string().trim().min(1, "Receiver contact person is required."),
  receiverPhoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  termsConditions: z.boolean(),
  preparedBy: z.string().trim().min(1, "Prepared by is required."),
  verifiedBy: z.string().trim().min(1, "Verified by is required."),
  approvedBy: z.string().trim().min(1, "Approved by is required."),
  goodsRows: z.array(goodsRowSchema).min(1, "Add at least one goods row."),
  routeRows: z.array(routeRowSchema),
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

  if (!values.termsConditions) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["termsConditions"],
      message: "Terms and conditions must be accepted.",
    });
  }

  values.goodsRows.forEach((row, index) => {
    const totalFare = Number(row.totalFare || 0);
    const advanceReceived = Number(row.advanceReceived || 0);

    if (row.advanceReceived && advanceReceived > totalFare) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["goodsRows", index, "advanceReceived"],
        message: "Received amount cannot be greater than total fare.",
      });
    }
  });

  values.routeRows.forEach((row, index) => {
    if (row.destination && row.destination === values.origin.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "destination"],
        message: "Route destination cannot match origin.",
      });
    }
  });
});

export const biltyStatusSchema = z.object({
  status: z.string().trim().min(1, "Status is required."),
});

export type BiltyFormValues = z.infer<typeof biltySchema>;
export type BiltyStatusFormValues = z.infer<typeof biltyStatusSchema>;
