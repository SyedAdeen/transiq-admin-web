import type { Driver } from "@/features/drivers/types";

export type Vehicle = {
  id: string;
  vehicleNumber: string;
  type: string;
  driverId?: string | null;
  driver?: Driver | null;
  createdAt?: string;
  updatedAt?: string;
};

export type VehiclePayload = {
  vehicleNumber: string;
  type: string;
  driverId?: string | null;
};

export type AssignDriverPayload = {
  driverId: string;
};
