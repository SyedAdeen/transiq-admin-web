import type { Driver } from "@/features/drivers/types";
import type { TermsAndConditions } from "@/features/terms-and-conditions/types";
import type { Vehicle } from "@/features/vehicles/types";
import type { WorkflowActor, WorkflowAssignmentSummary } from "@/features/workflow/types";

export type BiltyStatus = "CREATED" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED" | string;
export type BiltyCurrency = "PKR" | "USD" | "EUR";
export type BiltyGoodsUnit = "box" | "roll" | "bales" | "bottles" | "pieces";

export type BiltyNextNumber = {
  biltyNumber: string;
};

export type TransportDetailOption = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  sortOrder: number;
};

export type ContainerType = TransportDetailOption;
export type TankerType = TransportDetailOption;
export type TrailerType = TransportDetailOption;
export type TruckBodyType = TransportDetailOption;
export type PickupVanType = TransportDetailOption;

export type TransportDetailsOptions = {
  vehicleTypes: string[];
  containerTypes: ContainerType[];
  tankerTypes: TankerType[];
  trailerTypes: TrailerType[];
  truckBodyTypes: TruckBodyType[];
  pickupVanTypes: PickupVanType[];
};

type TransportNumber = number | string;

export type ContainerTransportDetailPayload = {
  containerTypeId?: string;
  containerNumber?: string;
  isoCode?: string;
  sealNumber?: string;
  tareWeight?: TransportNumber;
  maxGrossWeight?: TransportNumber;
  payload?: TransportNumber;
  cubicCapacity?: TransportNumber;
};

export type TankerTransportDetailPayload = {
  tankerTypeId?: string;
  tankCapacityLiters?: TransportNumber;
  compartmentsCount?: TransportNumber;
  compartmentDetails?: unknown;
  materialType?: string;
  sealNumber?: string;
  calibrationCertificateNumber?: string;
  pressureTestCertificateNumber?: string;
  hazardousGoodsPermitNumber?: string;
  calibrationExpiryDate?: string;
  pressureTestExpiryDate?: string;
  lastCleaningDate?: string;
  hazardousGoodsPermitExpiry?: string;
};

export type TrailerTransportDetailPayload = {
  trailerTypeId?: string;
  containerTypeId?: string;
  containerNumber?: string;
  isoCode?: string;
  sealNumber?: string;
  trailerRegistrationNumber?: string;
  trailerChassisNumber?: string;
  axleConfiguration?: string;
  axleCount?: TransportNumber;
  trailerLength?: TransportNumber;
  tareWeight?: TransportNumber;
  maxGrossWeight?: TransportNumber;
  payload?: TransportNumber;
  cubicCapacity?: TransportNumber;
  payloadCapacity?: TransportNumber;
};

export type TruckTransportDetailPayload = {
  truckBodyTypeId?: string;
  axleConfiguration?: string;
  permitNumber?: string;
  loadCapacity?: TransportNumber;
  bodyLength?: TransportNumber;
  bodyWidth?: TransportNumber;
  bodyHeight?: TransportNumber;
  isCovered?: boolean;
  permitExpiryDate?: string;
};

export type PickupVanTransportDetailPayload = {
  pickupVanTypeId?: string;
  loadCapacity?: TransportNumber;
  cargoLength?: TransportNumber;
  cargoWidth?: TransportNumber;
  cargoHeight?: TransportNumber;
  isCovered?: boolean;
};

export type BiltyTransportDetailsPayload = {
  container?: ContainerTransportDetailPayload;
  tanker?: TankerTransportDetailPayload;
  trailer?: TrailerTransportDetailPayload;
  truck?: TruckTransportDetailPayload;
  pickupVan?: PickupVanTransportDetailPayload;
};

export type ContainerTransportDetail = ContainerTransportDetailPayload & {
  containerType?: ContainerType | null;
};

export type TankerTransportDetail = Omit<TankerTransportDetailPayload, "compartmentDetails"> & {
  compartmentDetails?: unknown;
  tankerType?: TankerType | null;
};

export type TrailerTransportDetail = TrailerTransportDetailPayload & {
  trailerType?: TrailerType | null;
  containerType?: ContainerType | null;
};

export type TruckTransportDetail = TruckTransportDetailPayload & {
  truckBodyType?: TruckBodyType | null;
};

export type PickupVanTransportDetail = PickupVanTransportDetailPayload & {
  pickupVanType?: PickupVanType | null;
};

export type Bilty = {
  id: string;
  date?: string;
  biltyNumber?: string;
  qrCode?: string;
  vehicleId?: string;
  driverId?: string;
  origin: string;
  destination: string;
  route?: string;
  routes?: BiltyRoute[];
  routePermitNumber?: string | null;
  digitalInvoiceNumber?: string | null;
  senderName?: string;
  senderAddress?: string | null;
  senderContactPerson?: string | null;
  senderPhoneNumber?: string;
  senderStrNumber?: string | null;
  senderNtnNumber?: string | null;
  receiverName?: string;
  receiverAddress?: string | null;
  receiverContactPerson?: string | null;
  receiverPhoneNumber?: string;
  receiverStrNumber?: string | null;
  receiverNtnNumber?: string | null;
  termsConditions?: boolean | null;
  termsAndConditionsId?: string | null;
  termsAndConditions?: TermsAndConditions | null;
  preparedBy?: WorkflowActor | string | null;
  verifiedBy?: WorkflowActor | string | null;
  approvedBy?: WorkflowActor | string | null;
  goods?: BiltyGoods[];
  serialNumber?: string;
  particular?: string;
  factor?: string;
  quantity?: number;
  weightTotal?: number;
  totalFare?: number;
  advanceReceived?: number;
  balanceReceivable?: number;
  currency?: BiltyCurrency;
  issueDateTime?: string;
  issuedBy?: string;
  departureDateTime?: string;
  arrivalDateTime?: string;
  status: BiltyStatus;
  approvalStatus?: string | null;
  workflowStatus?: string | null;
  workflowAssignment?: WorkflowAssignmentSummary | null;
  latestRejectionRemarks?: string | null;
  rejectionRemarks?: string | null;
  verifier?: WorkflowActor | null;
  approver?: WorkflowActor | null;
  vehicle?: Vehicle | null;
  driver?: Driver | null;
  containerDetail?: ContainerTransportDetail | null;
  tankerDetail?: TankerTransportDetail | null;
  trailerDetail?: TrailerTransportDetail | null;
  truckDetail?: TruckTransportDetail | null;
  pickupVanDetail?: PickupVanTransportDetail | null;
  createdAt?: string;
  updatedAt?: string;
};

export type BiltyGoods = {
  id?: string;
  srNo: number;
  particular: string;
  factor: string;
  unit: BiltyGoodsUnit;
  totalUnit: number;
  weight?: number | null;
  totalQtyDestination: string;
  totalFare: number;
  advanceReceived: number;
  balanceRemaining: number;
  currency: BiltyCurrency;
};

export type BiltyRoute = {
  id?: string;
  destination: string;
  arrivalTime?: string | null;
  departureTime?: string | null;
};

export type CreateBiltyPayload = {
  date: string;
  biltyNumber: string;
  vehicleId: string;
  driverId: string;
  origin: string;
  destination: string;
  route?: string;
  routePermitNumber?: string | null;
  digitalInvoiceNumber?: string | null;
  senderName: string;
  senderAddress: string;
  senderContactPerson: string;
  senderPhoneNumber: string;
  senderStrNumber?: string | null;
  senderNtnNumber: string;
  receiverName: string;
  receiverAddress: string;
  receiverContactPerson: string;
  receiverPhoneNumber: string;
  receiverStrNumber?: string | null;
  receiverNtnNumber: string;
  termsConditions: boolean;
  termsAndConditionsId?: string | null;
  serialNumber?: string;
  goods?: BiltyGoods[];
  routes?: BiltyRoute[];
  issuedBy?: string;
  departureDateTime: string;
  arrivalDateTime: string;
  transportDetails?: BiltyTransportDetailsPayload;
};

export type UpdateBiltyStatusPayload = {
  status: BiltyStatus;
};
