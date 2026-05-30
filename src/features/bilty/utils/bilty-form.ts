import type { DefaultValues } from "react-hook-form";

import type { Bilty, BiltyCurrency, BiltyGoodsUnit, BiltyTransportDetailsPayload, CreateBiltyPayload } from "@/features/bilty/types";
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
  { label: "Gram", value: "GRAM" },
  { label: "Litres", value: "LITRE" },
  { label: "Pound", value: "LB" },
  { label: "Ounce", value: "OZ" },
  { label: "Maund", value: "MAUND" },
] as const;

export const biltyGoodsUnitOptions = [
  { label: "Box", value: "box" },
  { label: "Roll", value: "roll" },
  { label: "Bales", value: "bales" },
  { label: "Bottles", value: "bottles" },
  { label: "Pieces", value: "pieces" },
] as const;

export const biltyTermsConditions = [
  "Goods details, route, driver, and vehicle information must be verified before dispatch.",
  "The sender is responsible for declaring accurate goods quantity, fare, and delivery destination.",
  "The transporter is not liable for delays caused by road closures, official checks, weather, or incomplete documentation.",
] as const;

const defaultBiltyCompanyName = "Transiq";

const emptyGoodsRow = {
  srNo: "1",
  particular: "",
  factor: "",
  unit: "",
  totalUnit: "",
  weight: "",
  totalQtyDestination: "",
  totalFare: "",
  advanceReceived: "",
  balanceRemaining: "",
};

const emptyRouteRow = {
  destination: "",
  arrivalTime: "",
  departureTime: "",
};

type LegacyBiltyFormDefaults = Partial<BiltyFormValues> & {
  serialNumber?: string;
  particular?: string;
  factor?: string;
  quantity?: string;
  weightTotal?: string;
  totalFare?: string;
  advanceReceived?: string;
  balanceReceivable?: string;
};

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

function getInputDateTimeSortValue(value?: string | null) {
  const inputValue = toInputDateTimeValue(value);
  return inputValue ? new Date(inputValue).getTime() : Number.POSITIVE_INFINITY;
}

function getRouteRowSortValue(row: { arrivalTime?: string | null; departureTime?: string | null }) {
  return Math.min(getInputDateTimeSortValue(row.arrivalTime), getInputDateTimeSortValue(row.departureTime));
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

export function createEmptyGoodsRow() {
  return { ...emptyGoodsRow };
}

export function createEmptyRouteRow() {
  return { ...emptyRouteRow };
}

function getGoodsRowsFromDefaultValues(defaultValues?: LegacyBiltyFormDefaults) {
  if (defaultValues?.goodsRows?.length) {
    return defaultValues.goodsRows.map((row, index) => ({
      ...row,
      srNo: String(index + 1),
    }));
  }

  if (
    defaultValues?.serialNumber ||
    defaultValues?.particular ||
    defaultValues?.factor ||
    defaultValues?.quantity ||
    defaultValues?.weightTotal ||
    defaultValues?.totalFare ||
    defaultValues?.advanceReceived ||
    defaultValues?.balanceReceivable
  ) {
    return [
      {
        srNo: "1",
        particular: defaultValues.particular ?? "",
        factor: defaultValues.factor ?? "",
        unit: "",
        totalUnit: defaultValues.quantity ?? "",
        weight: "",
        totalQtyDestination: defaultValues.weightTotal ?? "",
        totalFare: defaultValues.totalFare ?? "",
        advanceReceived: defaultValues.advanceReceived ?? "",
        balanceRemaining: defaultValues.balanceReceivable ?? "",
      },
    ];
  }

  return [createEmptyGoodsRow()];
}

function getGoodsRowsFromBilty(bilty: Bilty) {
  if (bilty.goods?.length) {
    return bilty.goods.map((item, index) => ({
      srNo: String(index + 1),
      particular: item.particular ?? "",
      factor: item.factor ?? "",
      unit: item.unit ?? "",
      totalUnit: item.totalUnit?.toString() ?? "",
      weight: item.weight?.toString() ?? "",
      totalQtyDestination: item.totalQtyDestination ?? "",
      totalFare: item.totalFare?.toString() ?? "",
      advanceReceived: item.advanceReceived?.toString() ?? "",
      balanceRemaining: item.balanceRemaining?.toString() ?? "",
    }));
  }

  return [
    {
      srNo: "1",
      particular: bilty.particular ?? "",
      factor: bilty.factor ?? "",
      unit: "",
      totalUnit: bilty.quantity?.toString() ?? "",
      weight: "",
      totalQtyDestination: bilty.weightTotal?.toString() ?? "",
      totalFare: bilty.totalFare?.toString() ?? "",
      advanceReceived: bilty.advanceReceived?.toString() ?? "",
      balanceRemaining: bilty.balanceReceivable?.toString() ?? "",
    },
  ];
}

function getRouteRowsFromDefaultValues(defaultValues?: Partial<BiltyFormValues>) {
  if (defaultValues?.routeRows?.length) {
    return defaultValues.routeRows;
  }

  return [];
}

function getRouteRowsFromBilty(bilty: Bilty) {
  if (bilty.routes?.length) {
    return bilty.routes
      .filter((route) => route.destination && route.destination !== bilty.origin && route.destination !== bilty.destination)
      .sort((first, second) => getRouteRowSortValue(first) - getRouteRowSortValue(second))
      .map((route) => ({
        destination: route.destination ?? "",
        arrivalTime: toInputDateTimeValue(route.arrivalTime),
        departureTime: toInputDateTimeValue(route.departureTime),
      }));
  }

  return [];
}

export function getBiltyFormDefaults(defaultValues?: LegacyBiltyFormDefaults): DefaultValues<BiltyFormValues> {
  return {
    date: toInputDateValue(defaultValues?.date),
    biltyNumber: defaultValues?.biltyNumber ?? "",
    vehicleId: defaultValues?.vehicleId ?? "",
    driverId: defaultValues?.driverId ?? "",
    origin: defaultValues?.origin ?? "",
    destination: defaultValues?.destination ?? "",
    route: defaultValues?.route ?? "",
    status: defaultValues?.status ?? "CREATED",
    senderName: defaultValues?.senderName ?? "",
    senderAddress: defaultValues?.senderAddress ?? "",
    senderContactPerson: defaultValues?.senderContactPerson ?? "",
    senderPhoneNumber: formatPakPhoneNumber(defaultValues?.senderPhoneNumber),
    receiverName: defaultValues?.receiverName ?? "",
    receiverAddress: defaultValues?.receiverAddress ?? "",
    receiverContactPerson: defaultValues?.receiverContactPerson ?? "",
    receiverPhoneNumber: formatPakPhoneNumber(defaultValues?.receiverPhoneNumber),
    termsConditions: defaultValues?.termsConditions ?? false,
    preparedBy: defaultValues?.preparedBy ?? "",
    verifiedBy: defaultValues?.verifiedBy ?? "",
    approvedBy: defaultValues?.approvedBy ?? "",
    goodsRows: getGoodsRowsFromDefaultValues(defaultValues),
    routeRows: getRouteRowsFromDefaultValues(defaultValues),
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
    trailerAxleConfiguration: "",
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
    status: bilty.status ?? "CREATED",
    senderName: bilty.senderName,
    senderAddress: bilty.senderAddress ?? "",
    senderContactPerson: bilty.senderContactPerson ?? "",
    senderPhoneNumber: formatPakPhoneNumber(bilty.senderPhoneNumber),
    receiverName: bilty.receiverName,
    receiverAddress: bilty.receiverAddress ?? "",
    receiverContactPerson: bilty.receiverContactPerson ?? "",
    receiverPhoneNumber: formatPakPhoneNumber(bilty.receiverPhoneNumber),
    termsConditions: Boolean(bilty.termsConditions),
    preparedBy: bilty.preparedBy ?? "",
    verifiedBy: bilty.verifiedBy ?? "",
    approvedBy: bilty.approvedBy ?? "",
    goodsRows: getGoodsRowsFromBilty(bilty),
    routeRows: getRouteRowsFromBilty(bilty),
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
    trailerAxleConfiguration: "",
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
  const goods = values.goodsRows.map((row, index) => ({
    srNo: Number(row.srNo || index + 1),
    particular: row.particular.trim(),
    totalUnit: Number(row.totalUnit),
    unit: row.unit as BiltyGoodsUnit,
    weight: row.weight.trim() ? Number(row.weight) : null,
    factor: row.factor.trim(),
    totalQtyDestination: row.totalQtyDestination.trim(),
    totalFare: Number(row.totalFare),
    advanceReceived: Number(row.advanceReceived || 0),
    balanceRemaining: Number(row.balanceRemaining || 0),
    currency: values.currency,
  }));
  const routes = [...values.routeRows]
    .sort((first, second) => getRouteRowSortValue(first) - getRouteRowSortValue(second))
    .map((row) => ({
      destination: row.destination.trim(),
      arrivalTime: row.arrivalTime.trim() ? new Date(row.arrivalTime).toISOString() : undefined,
      departureTime: row.departureTime.trim() ? new Date(row.departureTime).toISOString() : undefined,
    }))
    .filter((row) => row.destination && row.destination !== values.origin.trim() && row.destination !== values.destination.trim());
  const firstSerialNumber = goods.find((row) => row.srNo)?.srNo.toString();
  const departureDateTime = new Date(values.departureDateTime).toISOString();
  const arrivalDateTime = new Date(values.arrivalDateTime).toISOString();

  const payload: CreateBiltyPayload = {
    date: new Date(values.date).toISOString(),
    biltyNumber: values.biltyNumber.trim(),
    vehicleId: values.vehicleId,
    driverId: values.driverId,
    origin: values.origin.trim(),
    destination: values.destination.trim(),
    // route: values.route.trim() || undefined,
    routes,
    status: values.status.trim() || "CREATED",
    senderName: values.senderName.trim(),
    senderAddress: values.senderAddress.trim(),
    senderContactPerson: values.senderContactPerson.trim(),
    senderPhoneNumber: stripPakPhoneNumber(values.senderPhoneNumber),
    receiverName: values.receiverName.trim(),
    receiverAddress: values.receiverAddress.trim(),
    receiverContactPerson: values.receiverContactPerson.trim(),
    receiverPhoneNumber: stripPakPhoneNumber(values.receiverPhoneNumber),
    termsConditions: values.termsConditions,
    preparedBy: values.preparedBy.trim(),
    verifiedBy: values.verifiedBy.trim(),
    approvedBy: values.approvedBy.trim(),
    serialNumber: firstSerialNumber || undefined,
    goods,
    issueDateTime: new Date(values.issueDateTime).toISOString(),
    issuedBy: values.issuedBy.trim(),
    departureDateTime,
    arrivalDateTime,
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
