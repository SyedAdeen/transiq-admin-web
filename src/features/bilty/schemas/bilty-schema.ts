import { z } from "zod";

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
    .refine((value) => !value || /^\d+$/.test(value), "Only numbers are allowed.")
    .refine((value) => !value || (!Number.isNaN(Number(value)) && Number(value) > 0), "Value must be a positive number.");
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
  senderPhoneNumber: z.string().trim().regex(/^03\d{9}$/, "Phone number must start with 03 and contain 11 digits."),
  receiverName: z.string().trim().min(1, "Receiver name is required."),
  receiverPhoneNumber: z.string().trim().regex(/^03\d{9}$/, "Phone number must start with 03 and contain 11 digits."),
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
});

export const biltyStatusSchema = z.object({
  status: z.string().trim().min(1, "Status is required."),
});

export type BiltyFormValues = z.infer<typeof biltySchema>;
export type BiltyStatusFormValues = z.infer<typeof biltyStatusSchema>;
