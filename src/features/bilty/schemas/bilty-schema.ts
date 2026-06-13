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

function getDateTime(value: string) {
  return value && isValidDateTimeInput(value) ? new Date(value).getTime() : undefined;
}

function getStopStart(row: { arrivalTime: string; departureTime: string }) {
  return getDateTime(row.arrivalTime) ?? getDateTime(row.departureTime);
}

function getStopEnd(row: { arrivalTime: string; departureTime: string }) {
  return getDateTime(row.departureTime) ?? getDateTime(row.arrivalTime);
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
  destination: z.string().trim().min(1, "Stop destination is required."),
  arrivalTime: z.string().trim().refine((value) => !value || isValidDateTimeInput(value), "Arrival time must be valid."),
  departureTime: z.string().trim().refine((value) => !value || isValidDateTimeInput(value), "Departure time must be valid."),
});

function optionalDateInput(message: string) {
  return z.string().trim().refine((value) => !value || isValidDateInput(value), message);
}

function optionalDigitsOnly(label: string) {
  return z
    .string()
    .trim()
    .refine((value) => !value || /^\d+$/.test(value), `${label} must contain only digits.`);
}

function requiredNtn(label: string) {
  return z.string().trim().regex(/^\d{7,13}$/, `${label} must contain 7 to 13 digits.`);
}

function requiredLettersAndSpaces(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .regex(/^[A-Za-z\s]+$/, `${label} must contain alphabets only.`);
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
  routePermitNumber: z.string().trim(),
  digitalInvoiceNumber: z.string().trim(),
  senderName: requiredLettersAndSpaces("Sender name"),
  senderAddress: z.string().trim().min(1, "Sender address is required."),
  senderContactPerson: requiredLettersAndSpaces("Sender contact person"),
  senderPhoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  senderStrNumber: optionalDigitsOnly("Sender STR number"),
  senderNtnNumber: requiredNtn("Sender NTN number"),
  receiverName: requiredLettersAndSpaces("Receiver name"),
  receiverAddress: z.string().trim().min(1, "Receiver address is required."),
  receiverContactPerson: requiredLettersAndSpaces("Receiver contact person"),
  receiverPhoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  receiverStrNumber: optionalDigitsOnly("Receiver STR number"),
  receiverNtnNumber: requiredNtn("Receiver NTN number"),
  termsAndConditionsId: z.string().trim().min(1, "Select terms and conditions."),
  termsConditions: z.boolean(),
  goodsRows: z.array(goodsRowSchema).min(1, "Add at least one goods row."),
  routeRows: z.array(routeRowSchema),
  currency: z.enum(currencyValues, { message: "Currency is required." }),
  issuedBy: z.string().trim(),
  departureDateTime: z.string().trim().refine(isValidDateTimeInput, "Departure date & time is required."),
  arrivalDateTime: z.string().trim().refine(isValidDateTimeInput, "Arrival date & time is required."),
  containerTypeId: z.string().trim(),
  containerNumber: z.string().trim().refine((value) => !value || value.length === 11, "Container number must be 11 characters."),
  isoCode: z.string().trim().max(4, "ISO code must be 4 characters or fewer."),
  containerSealNumber: z.string().trim(),
  containerTareWeight: z.string().trim(),
  containerMaxGrossWeight: z.string().trim(),
  containerPayload: z.string().trim(),
  containerCubicCapacity: z.string().trim(),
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

  if (values.origin.trim() && values.destination.trim() && values.origin.trim() === values.destination.trim()) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["destination"],
      message: "Destination cannot match origin.",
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

  const routeDestinationOptions = new Set([
    ...values.routeRows.map((row) => row.destination.trim()).filter(Boolean),
    values.destination.trim(),
  ]);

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

    if (row.totalQtyDestination && !routeDestinationOptions.has(row.totalQtyDestination.trim())) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["goodsRows", index, "totalQtyDestination"],
        message: "Select a destination from the route.",
      });
    }
  });

  const seenRouteDestinations = new Set<string>();
  const routeStartTime = getDateTime(values.departureDateTime);
  const routeEndTime = getDateTime(values.arrivalDateTime);
  const sortedTimedRouteRows = values.routeRows
    .map((row, index) => ({
      index,
      start: getStopStart(row),
      end: getStopEnd(row),
    }))
    .filter((row): row is { index: number; start: number; end: number } => row.start !== undefined && row.end !== undefined)
    .sort((first, second) => first.start - second.start);

  values.routeRows.forEach((row, index) => {
    const destination = row.destination.trim();
    const stopStart = getStopStart(row);
    const stopEnd = getStopEnd(row);

    if (destination && destination === values.origin.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "destination"],
        message: "Stop destination cannot match origin.",
      });
    }

    if (destination && destination === values.destination.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "destination"],
        message: "Stop destination cannot match final destination.",
      });
    }

    if (destination && seenRouteDestinations.has(destination)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "destination"],
        message: "Stop destination is already added.",
      });
    }

    if (destination) {
      seenRouteDestinations.add(destination);
    }

    if (
      row.arrivalTime &&
      row.departureTime &&
      isValidDateTimeInput(row.arrivalTime) &&
      isValidDateTimeInput(row.departureTime) &&
      new Date(row.arrivalTime).getTime() > new Date(row.departureTime).getTime()
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "departureTime"],
        message: "Departure time cannot be earlier than arrival time.",
      });
    }

    if (routeStartTime !== undefined && stopStart !== undefined && stopStart < routeStartTime) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "arrivalTime"],
        message: "Stop time cannot be before origin departure.",
      });
    }

    if (routeEndTime !== undefined && stopEnd !== undefined && stopEnd > routeEndTime) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "departureTime"],
        message: "Stop time cannot be after destination arrival.",
      });
    }

    const sortedIndex = sortedTimedRouteRows.findIndex((timedRow) => timedRow.index === index);
    const previousStop = sortedIndex > 0 ? sortedTimedRouteRows[sortedIndex - 1] : undefined;
    const nextStop = sortedIndex >= 0 ? sortedTimedRouteRows[sortedIndex + 1] : undefined;

    if (previousStop && stopStart !== undefined && previousStop.end > stopStart) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "arrivalTime"],
        message: "Stop time overlaps the previous stop.",
      });
    }

    if (nextStop && stopEnd !== undefined && stopEnd > nextStop.start) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["routeRows", index, "departureTime"],
        message: "Stop time overlaps the next stop.",
      });
    }
  });
});

export const biltyStatusSchema = z.object({
  status: z.string().trim().min(1, "Status is required."),
});

export type BiltyFormValues = z.infer<typeof biltySchema>;
export type BiltyStatusFormValues = z.infer<typeof biltyStatusSchema>;
