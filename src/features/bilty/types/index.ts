import type { Driver } from "@/features/drivers/types";
import type { Vehicle } from "@/features/vehicles/types";

export type BiltyStatus = "CREATED" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED" | string;

export type Bilty = {
  id: string;
  biltyNumber?: string;
  qrCode?: string;
  vehicleId?: string;
  driverId?: string;
  origin: string;
  destination: string;
  route: string;
  status: BiltyStatus;
  vehicle?: Vehicle | null;
  driver?: Driver | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateBiltyPayload = {
  vehicleId: string;
  driverId: string;
  origin: string;
  destination: string;
  route: string;
};

export type UpdateBiltyStatusPayload = {
  status: BiltyStatus;
};
