import type { Driver } from "@/features/drivers/types";
import type { Vehicle } from "@/features/vehicles/types";

export type BiltyStatus = "CREATED" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED" | string;
export type BiltyCurrency = "PKR" | "USD" | "EUR";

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
  senderName?: string;
  senderPhoneNumber?: string;
  receiverName?: string;
  receiverPhoneNumber?: string;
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
  vehicle?: Vehicle | null;
  driver?: Driver | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateBiltyPayload = {
  date: string;
  biltyNumber: string;
  vehicleId: string;
  driverId: string;
  origin: string;
  destination: string;
  route?: string;
  senderName: string;
  senderPhoneNumber: string;
  receiverName: string;
  receiverPhoneNumber: string;
  serialNumber?: string;
  particular?: string;
  factor?: string;
  quantity: number;
  weightTotal?: number;
  totalFare: number;
  advanceReceived?: number;
  balanceReceivable?: number;
  currency: BiltyCurrency;
  issueDateTime: string;
  issuedBy: string;
  departureDateTime: string;
  arrivalDateTime: string;
};

export type UpdateBiltyStatusPayload = {
  status: BiltyStatus;
};
