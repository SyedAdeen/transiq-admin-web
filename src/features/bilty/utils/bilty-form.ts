import type { DefaultValues } from "react-hook-form";

import type { Bilty, BiltyCurrency, BiltyTransportDetailsPayload, CreateBiltyPayload } from "@/features/bilty/types";
import type { BiltyFormValues } from "@/features/bilty/schemas/bilty-schema";
import { formatPakPhoneNumber, stripPakPhoneNumber } from "@/lib/utils/format";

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

function toIsoDateString(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

function toOptionalIsoDateString(value: string) {
  const trimmed = value.trim();
  return trimmed ? toIsoDateString(trimmed) : undefined;
}

function optionalTrimmed(value: string) {
  const trimmed = value.trim();
  return trimmed || undefined;
}

export function keepDigitsOnly(value?: string | null) {
  return (value ?? "").replace(/\D/g, "");
}

export function keepNumericInput(value?: string | null) {
  const cleaned = (value ?? "").replace(/[^\d.]/g, "");
  const [whole = "", ...decimalParts] = cleaned.split(".");

  if (!decimalParts.length) {
    return whole;
  }

  return `${whole}.${decimalParts.join("")}`;
}

export type NormalizedTransportType = "truck" | "trailer" | "container" | "pickup-van" | "tanker";

export function normalizeTransportType(value?: string | null): NormalizedTransportType | undefined {
  const normalized = (value ?? "").trim().toLowerCase().replace(/[_\s]+/g, "-");

  if (normalized === "truck") {
    return "truck";
  }

  if (normalized === "trailer") {
    return "trailer";
  }

  if (normalized === "container") {
    return "container";
  }

  if (normalized === "pickup-van" || normalized === "pickup" || normalized === "van") {
    return "pickup-van";
  }

  if (normalized === "tanker") {
    return "tanker";
  }

  return undefined;
}

export const transportDetailFieldNames = [
  "containerTypeId",
  "containerNumber",
  "isoCode",
  "containerSealNumber",
  "containerTareWeight",
  "containerMaxGrossWeight",
  "containerPayload",
  "containerCubicCapacity",
  "tankerTypeId",
  "tankCapacityLiters",
  "compartmentsCount",
  "compartmentDetails",
  "materialType",
  "tankerSealNumber",
  "calibrationCertificateNumber",
  "pressureTestCertificateNumber",
  "hazardousGoodsPermitNumber",
  "calibrationExpiryDate",
  "pressureTestExpiryDate",
  "lastCleaningDate",
  "hazardousGoodsPermitExpiry",
  "trailerTypeId",
  "trailerRegistrationNumber",
  "trailerChassisNumber",
  "trailerAxleConfiguration",
  "axleCount",
  "trailerLength",
  "trailerTareWeight",
  "trailerMaxGrossWeight",
  "payloadCapacity",
  "truckBodyTypeId",
  "truckAxleConfiguration",
  "permitNumber",
  "loadCapacity",
  "bodyLength",
  "bodyWidth",
  "bodyHeight",
  "truckIsCovered",
  "permitExpiryDate",
  "pickupVanTypeId",
  "pickupVanLoadCapacity",
  "cargoLength",
  "cargoWidth",
  "cargoHeight",
  "pickupVanIsCovered",
] as const satisfies readonly (keyof BiltyFormValues)[];

function hasDetailValues(record: Record<string, unknown>) {
  return Object.values(record).some((value) => {
    if (typeof value === "boolean") {
      return value;
    }

    return value !== undefined && value !== null && value !== "";
  });
}

function buildTransportDetails(values: BiltyFormValues, transportType?: NormalizedTransportType): BiltyTransportDetailsPayload | undefined {
  if (transportType === "container") {
    const container = {
      containerTypeId: optionalTrimmed(values.containerTypeId),
      containerNumber: optionalTrimmed(values.containerNumber),
      isoCode: optionalTrimmed(values.isoCode),
      sealNumber: optionalTrimmed(values.containerSealNumber),
      tareWeight: toOptionalNumber(values.containerTareWeight),
      maxGrossWeight: toOptionalNumber(values.containerMaxGrossWeight),
      payload: toOptionalNumber(values.containerPayload),
      cubicCapacity: toOptionalNumber(values.containerCubicCapacity),
    };

    return hasDetailValues(container) ? { container } : undefined;
  }

  if (transportType === "tanker") {
    const compartmentDetails = optionalTrimmed(values.compartmentDetails);
    const tanker = {
      tankerTypeId: optionalTrimmed(values.tankerTypeId),
      tankCapacityLiters: toOptionalNumber(values.tankCapacityLiters),
      compartmentsCount: toOptionalNumber(values.compartmentsCount),
      compartmentDetails: compartmentDetails ? JSON.parse(compartmentDetails) : undefined,
      materialType: optionalTrimmed(values.materialType),
      sealNumber: optionalTrimmed(values.tankerSealNumber),
      calibrationCertificateNumber: optionalTrimmed(values.calibrationCertificateNumber),
      pressureTestCertificateNumber: optionalTrimmed(values.pressureTestCertificateNumber),
      hazardousGoodsPermitNumber: optionalTrimmed(values.hazardousGoodsPermitNumber),
      calibrationExpiryDate: toOptionalIsoDateString(values.calibrationExpiryDate),
      pressureTestExpiryDate: toOptionalIsoDateString(values.pressureTestExpiryDate),
      lastCleaningDate: toOptionalIsoDateString(values.lastCleaningDate),
      hazardousGoodsPermitExpiry: toOptionalIsoDateString(values.hazardousGoodsPermitExpiry),
    };

    return hasDetailValues(tanker) ? { tanker } : undefined;
  }

  if (transportType === "trailer") {
    const trailer = {
      trailerTypeId: optionalTrimmed(values.trailerTypeId),
      trailerRegistrationNumber: optionalTrimmed(values.trailerRegistrationNumber),
      trailerChassisNumber: optionalTrimmed(values.trailerChassisNumber),
      axleConfiguration: optionalTrimmed(values.trailerAxleConfiguration),
      axleCount: toOptionalNumber(values.axleCount),
      trailerLength: toOptionalNumber(values.trailerLength),
      tareWeight: toOptionalNumber(values.trailerTareWeight),
      maxGrossWeight: toOptionalNumber(values.trailerMaxGrossWeight),
      payloadCapacity: toOptionalNumber(values.payloadCapacity),
    };

    return hasDetailValues(trailer) ? { trailer } : undefined;
  }

  if (transportType === "truck") {
    const truck = {
      truckBodyTypeId: optionalTrimmed(values.truckBodyTypeId),
      axleConfiguration: optionalTrimmed(values.truckAxleConfiguration),
      permitNumber: optionalTrimmed(values.permitNumber),
      loadCapacity: toOptionalNumber(values.loadCapacity),
      bodyLength: toOptionalNumber(values.bodyLength),
      bodyWidth: toOptionalNumber(values.bodyWidth),
      bodyHeight: toOptionalNumber(values.bodyHeight),
      isCovered: values.truckIsCovered || undefined,
      permitExpiryDate: toOptionalIsoDateString(values.permitExpiryDate),
    };

    return hasDetailValues(truck) ? { truck } : undefined;
  }

  if (transportType === "pickup-van") {
    const pickupVan = {
      pickupVanTypeId: optionalTrimmed(values.pickupVanTypeId),
      loadCapacity: toOptionalNumber(values.pickupVanLoadCapacity),
      cargoLength: toOptionalNumber(values.cargoLength),
      cargoWidth: toOptionalNumber(values.cargoWidth),
      cargoHeight: toOptionalNumber(values.cargoHeight),
      isCovered: values.pickupVanIsCovered || undefined,
    };

    return hasDetailValues(pickupVan) ? { pickupVan } : undefined;
  }

  return undefined;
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
    senderPhoneNumber: formatPakPhoneNumber(defaultValues?.senderPhoneNumber),
    receiverName: defaultValues?.receiverName ?? "",
    receiverPhoneNumber: formatPakPhoneNumber(defaultValues?.receiverPhoneNumber),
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
    containerTypeId: defaultValues?.containerTypeId ?? "",
    containerNumber: defaultValues?.containerNumber ?? "",
    isoCode: defaultValues?.isoCode ?? "",
    containerSealNumber: defaultValues?.containerSealNumber ?? "",
    containerTareWeight: defaultValues?.containerTareWeight ?? "",
    containerMaxGrossWeight: defaultValues?.containerMaxGrossWeight ?? "",
    containerPayload: defaultValues?.containerPayload ?? "",
    containerCubicCapacity: defaultValues?.containerCubicCapacity ?? "",
    tankerTypeId: defaultValues?.tankerTypeId ?? "",
    tankCapacityLiters: defaultValues?.tankCapacityLiters ?? "",
    compartmentsCount: defaultValues?.compartmentsCount ?? "",
    compartmentDetails: defaultValues?.compartmentDetails ?? "",
    materialType: defaultValues?.materialType ?? "",
    tankerSealNumber: defaultValues?.tankerSealNumber ?? "",
    calibrationCertificateNumber: defaultValues?.calibrationCertificateNumber ?? "",
    pressureTestCertificateNumber: defaultValues?.pressureTestCertificateNumber ?? "",
    hazardousGoodsPermitNumber: defaultValues?.hazardousGoodsPermitNumber ?? "",
    calibrationExpiryDate: toInputDateValue(defaultValues?.calibrationExpiryDate),
    pressureTestExpiryDate: toInputDateValue(defaultValues?.pressureTestExpiryDate),
    lastCleaningDate: toInputDateValue(defaultValues?.lastCleaningDate),
    hazardousGoodsPermitExpiry: toInputDateValue(defaultValues?.hazardousGoodsPermitExpiry),
    trailerTypeId: defaultValues?.trailerTypeId ?? "",
    trailerRegistrationNumber: defaultValues?.trailerRegistrationNumber ?? "",
    trailerChassisNumber: defaultValues?.trailerChassisNumber ?? "",
    trailerAxleConfiguration: defaultValues?.trailerAxleConfiguration ?? "",
    axleCount: defaultValues?.axleCount ?? "",
    trailerLength: defaultValues?.trailerLength ?? "",
    trailerTareWeight: defaultValues?.trailerTareWeight ?? "",
    trailerMaxGrossWeight: defaultValues?.trailerMaxGrossWeight ?? "",
    payloadCapacity: defaultValues?.payloadCapacity ?? "",
    truckBodyTypeId: defaultValues?.truckBodyTypeId ?? "",
    truckAxleConfiguration: defaultValues?.truckAxleConfiguration ?? "",
    permitNumber: defaultValues?.permitNumber ?? "",
    loadCapacity: defaultValues?.loadCapacity ?? "",
    bodyLength: defaultValues?.bodyLength ?? "",
    bodyWidth: defaultValues?.bodyWidth ?? "",
    bodyHeight: defaultValues?.bodyHeight ?? "",
    truckIsCovered: defaultValues?.truckIsCovered ?? false,
    permitExpiryDate: toInputDateValue(defaultValues?.permitExpiryDate),
    pickupVanTypeId: defaultValues?.pickupVanTypeId ?? "",
    pickupVanLoadCapacity: defaultValues?.pickupVanLoadCapacity ?? "",
    cargoLength: defaultValues?.cargoLength ?? "",
    cargoWidth: defaultValues?.cargoWidth ?? "",
    cargoHeight: defaultValues?.cargoHeight ?? "",
    pickupVanIsCovered: defaultValues?.pickupVanIsCovered ?? false,
  };
}

export function mapBiltyToFormValues(bilty?: Bilty): Partial<BiltyFormValues> | undefined {
  if (!bilty) {
    return undefined;
  }

  return {
    date: bilty.date,
    biltyNumber: bilty.biltyNumber,
    vehicleId: bilty.vehicleId,
    driverId: bilty.driverId,
    origin: bilty.origin,
    destination: bilty.destination,
    route: bilty.route,
    senderName: bilty.senderName,
    senderPhoneNumber: formatPakPhoneNumber(bilty.senderPhoneNumber),
    receiverName: bilty.receiverName,
    receiverPhoneNumber: formatPakPhoneNumber(bilty.receiverPhoneNumber),
    serialNumber: bilty.serialNumber,
    particular: bilty.particular,
    factor: bilty.factor,
    quantity: bilty.quantity?.toString(),
    weightTotal: bilty.weightTotal?.toString(),
    totalFare: bilty.totalFare?.toString(),
    advanceReceived: bilty.advanceReceived?.toString(),
    balanceReceivable: bilty.balanceReceivable?.toString(),
    currency: bilty.currency,
    issueDateTime: bilty.issueDateTime,
    issuedBy: bilty.issuedBy,
    departureDateTime: bilty.departureDateTime,
    arrivalDateTime: bilty.arrivalDateTime,
    containerTypeId: bilty.containerDetail?.containerTypeId ?? "",
    containerNumber: bilty.containerDetail?.containerNumber ?? "",
    isoCode: bilty.containerDetail?.isoCode ?? "",
    containerSealNumber: bilty.containerDetail?.sealNumber ?? "",
    containerTareWeight: bilty.containerDetail?.tareWeight?.toString() ?? "",
    containerMaxGrossWeight: bilty.containerDetail?.maxGrossWeight?.toString() ?? "",
    containerPayload: bilty.containerDetail?.payload?.toString() ?? "",
    containerCubicCapacity: bilty.containerDetail?.cubicCapacity?.toString() ?? "",
    tankerTypeId: bilty.tankerDetail?.tankerTypeId ?? "",
    tankCapacityLiters: bilty.tankerDetail?.tankCapacityLiters?.toString() ?? "",
    compartmentsCount: bilty.tankerDetail?.compartmentsCount?.toString() ?? "",
    compartmentDetails: bilty.tankerDetail?.compartmentDetails ? JSON.stringify(bilty.tankerDetail.compartmentDetails, null, 2) : "",
    materialType: bilty.tankerDetail?.materialType ?? "",
    tankerSealNumber: bilty.tankerDetail?.sealNumber ?? "",
    calibrationCertificateNumber: bilty.tankerDetail?.calibrationCertificateNumber ?? "",
    pressureTestCertificateNumber: bilty.tankerDetail?.pressureTestCertificateNumber ?? "",
    hazardousGoodsPermitNumber: bilty.tankerDetail?.hazardousGoodsPermitNumber ?? "",
    calibrationExpiryDate: bilty.tankerDetail?.calibrationExpiryDate,
    pressureTestExpiryDate: bilty.tankerDetail?.pressureTestExpiryDate,
    lastCleaningDate: bilty.tankerDetail?.lastCleaningDate,
    hazardousGoodsPermitExpiry: bilty.tankerDetail?.hazardousGoodsPermitExpiry,
    trailerTypeId: bilty.trailerDetail?.trailerTypeId ?? "",
    trailerRegistrationNumber: bilty.trailerDetail?.trailerRegistrationNumber ?? "",
    trailerChassisNumber: bilty.trailerDetail?.trailerChassisNumber ?? "",
    trailerAxleConfiguration: bilty.trailerDetail?.axleConfiguration ?? "",
    axleCount: bilty.trailerDetail?.axleCount?.toString() ?? "",
    trailerLength: bilty.trailerDetail?.trailerLength?.toString() ?? "",
    trailerTareWeight: bilty.trailerDetail?.tareWeight?.toString() ?? "",
    trailerMaxGrossWeight: bilty.trailerDetail?.maxGrossWeight?.toString() ?? "",
    payloadCapacity: bilty.trailerDetail?.payloadCapacity?.toString() ?? "",
    truckBodyTypeId: bilty.truckDetail?.truckBodyTypeId ?? "",
    truckAxleConfiguration: bilty.truckDetail?.axleConfiguration ?? "",
    permitNumber: bilty.truckDetail?.permitNumber ?? "",
    loadCapacity: bilty.truckDetail?.loadCapacity?.toString() ?? "",
    bodyLength: bilty.truckDetail?.bodyLength?.toString() ?? "",
    bodyWidth: bilty.truckDetail?.bodyWidth?.toString() ?? "",
    bodyHeight: bilty.truckDetail?.bodyHeight?.toString() ?? "",
    truckIsCovered: Boolean(bilty.truckDetail?.isCovered),
    permitExpiryDate: bilty.truckDetail?.permitExpiryDate,
    pickupVanTypeId: bilty.pickupVanDetail?.pickupVanTypeId ?? "",
    pickupVanLoadCapacity: bilty.pickupVanDetail?.loadCapacity?.toString() ?? "",
    cargoLength: bilty.pickupVanDetail?.cargoLength?.toString() ?? "",
    cargoWidth: bilty.pickupVanDetail?.cargoWidth?.toString() ?? "",
    cargoHeight: bilty.pickupVanDetail?.cargoHeight?.toString() ?? "",
    pickupVanIsCovered: Boolean(bilty.pickupVanDetail?.isCovered),
  };
}

export function transformBiltyFormValuesToPayload(values: BiltyFormValues, transportType?: NormalizedTransportType): CreateBiltyPayload {
  const payload: CreateBiltyPayload = {
    date: new Date(values.date).toISOString(),
    biltyNumber: values.biltyNumber.trim(),
    vehicleId: values.vehicleId,
    driverId: values.driverId,
    origin: values.origin.trim(),
    destination: values.destination.trim(),
    route: values.route.trim() || undefined,
    senderName: values.senderName.trim(),
    senderPhoneNumber: stripPakPhoneNumber(values.senderPhoneNumber),
    receiverName: values.receiverName.trim(),
    receiverPhoneNumber: stripPakPhoneNumber(values.receiverPhoneNumber),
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

  const transportDetails = buildTransportDetails(values, transportType);

  if (transportDetails) {
    payload.transportDetails = transportDetails;
  }

  return payload;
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
