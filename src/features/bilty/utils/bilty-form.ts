import type { DefaultValues } from "react-hook-form";

import type { BiltyCurrency, CreateBiltyPayload } from "@/features/bilty/types";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";

export const biltyCurrencyOptions: Array<{ label: BiltyCurrency; value: BiltyCurrency }> = [
  { label: "PKR", value: "PKR" },
  { label: "USD", value: "USD" },
  { label: "EUR", value: "EUR" },
];
export const biltyFactorOptions = [
  { label: "KG", value: "KG" },
  { label: "Ton", value: "TON" },
  { label: "Litre", value: "LITRE" },
  { label: "Piece", value: "PIECE" },
  { label: "Bag", value: "BAG" },
  { label: "Box", value: "BOX" },
] as const;

const defaultBiltyCompanyName = "Transiq";

function toInputDateValue(value?: string | null) {
  if (!value) {
    return "";
  }

  const directMatch = value.match(/^\d{4}-\d{2}-\d{2}/);

  if (directMatch) {
    return directMatch[0];
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function toInputDateTimeValue(value?: string | null) {
  if (!value) {
    return "";
  }

  const directMatch = value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);

  if (directMatch) {
    return directMatch[0];
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function toOptionalNumber(value: string) {
  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}

export function keepDigitsOnly(value?: string | null) {
  return (value ?? "").replace(/\D/g, "");
}

export function formatBulletList(value?: string | null) {
  const lines = (value ?? "").split(/\r?\n/);
  const formattedLines = lines.map((line) => {
    const cleaned = line.replace(/^\s*[-*]\s*/, "").trim();

    if (!cleaned) {
      return "";
    }

    return `- ${cleaned}`;
  });

  return formattedLines.join("\n").replace(/\n{3,}/g, "\n\n");
}

export function getBiltyCompanyName() {
  return process.env.NEXT_PUBLIC_BILTY_COMPANY_NAME?.trim() || defaultBiltyCompanyName;
}

export function getBiltyFormDefaults(defaultValues?: Partial<BiltyFormValues>): DefaultValues<BiltyFormValues> {
  return {
    date: toInputDateValue(defaultValues?.date),
    biltyNumber: defaultValues?.biltyNumber ?? "",
    vehicleId: defaultValues?.vehicleId ?? "",
    driverId: defaultValues?.driverId ?? "",
    origin: defaultValues?.origin ?? "",
    destination: defaultValues?.destination ?? "",
    route: defaultValues?.route ?? "",
    senderName: defaultValues?.senderName ?? "",
    senderPhoneNumber: defaultValues?.senderPhoneNumber ?? "",
    receiverName: defaultValues?.receiverName ?? "",
    receiverPhoneNumber: defaultValues?.receiverPhoneNumber ?? "",
    serialNumber: defaultValues?.serialNumber ?? "",
    particular: defaultValues?.particular ?? "",
    factor: defaultValues?.factor ?? "",
    quantity: defaultValues?.quantity ?? "",
    weightTotal: defaultValues?.weightTotal ?? "",
    totalFare: defaultValues?.totalFare ?? "",
    advanceReceived: defaultValues?.advanceReceived ?? "",
    balanceReceivable: defaultValues?.balanceReceivable ?? "",
    currency: defaultValues?.currency ?? "PKR",
    issueDateTime: toInputDateTimeValue(defaultValues?.issueDateTime),
    issuedBy: defaultValues?.issuedBy ?? "",
    departureDateTime: toInputDateTimeValue(defaultValues?.departureDateTime),
    arrivalDateTime: toInputDateTimeValue(defaultValues?.arrivalDateTime),
  };
}

export function transformBiltyFormValuesToPayload(values: BiltyFormValues): CreateBiltyPayload {
  return {
    date: new Date(values.date).toISOString(),
    biltyNumber: values.biltyNumber.trim(),
    vehicleId: values.vehicleId,
    driverId: values.driverId,
    origin: values.origin.trim(),
    destination: values.destination.trim(),
    route: values.route.trim() || undefined,
    senderName: values.senderName.trim(),
    senderPhoneNumber: values.senderPhoneNumber.trim(),
    receiverName: values.receiverName.trim(),
    receiverPhoneNumber: values.receiverPhoneNumber.trim(),
    serialNumber: values.serialNumber.trim() || undefined,
    particular: values.particular.trim() || undefined,
    factor: values.factor.trim() || undefined,
    quantity: Number(values.quantity),
    weightTotal: toOptionalNumber(values.weightTotal),
    totalFare: Number(values.totalFare),
    advanceReceived: toOptionalNumber(values.advanceReceived),
    balanceReceivable: toOptionalNumber(values.balanceReceivable),
    currency: values.currency,
    issueDateTime: new Date(values.issueDateTime).toISOString(),
    issuedBy: values.issuedBy.trim(),
    departureDateTime: new Date(values.departureDateTime).toISOString(),
    arrivalDateTime: new Date(values.arrivalDateTime).toISOString(),
  };
}

export function formatBiltyDateOnly(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
  }).format(date);
}

export function formatBiltyCurrencyAmount(value?: number | null, currency?: BiltyCurrency | null) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: currency || "PKR",
    maximumFractionDigits: 2,
  }).format(value);
}
