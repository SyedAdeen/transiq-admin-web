import type { Driver } from "@/features/drivers/types";

export type Vehicle = {
  id: string;
  vehicleNumber: string;
  type: string;
  driverId?: string | null;
  driver?: Driver | null;
  registrationCardFrontUrl?: string | null;
  registrationCardBackUrl?: string | null;
  ownerName?: string | null;
  fatherHusbandName?: string | null;
  cnic?: string | null;
  engineNumber?: string | null;
  chassisNumber?: string | null;
  importPurchaseDate?: string | null;
  registrationDate?: string | null;
  make?: string | null;
  seatingCapacity?: number | null;
  makerName?: string | null;
  horsePowerCc?: string | number | null;
  bodyType?: string | null;
  manufacturingYear?: number | null;
  color?: string | null;
  fuelCapacity?: string | number | null;
  taxPaidUpTo?: string | null;
  taxPaidLifetime?: boolean | null;
  createdAt?: string;
  updatedAt?: string;
};

export type VehiclePayload = {
  vehicleNumber: string;
  type: string;
  driverId?: string | null;
  registrationCardFront?: File;
  registrationCardBack?: File;
  ownerName: string;
  fatherHusbandName: string;
  cnic: string;
  engineNumber: string;
  chassisNumber: string;
  importPurchaseDate: string;
  registrationDate: string;
  make: string;
  seatingCapacity: number;
  makerName: string;
  horsePowerCc: string;
  bodyType: string;
  manufacturingYear: number;
  color: string;
  fuelCapacity: string;
  taxPaidUpTo?: string;
  taxPaidLifetime: boolean;
};

export type AssignDriverPayload = {
  driverId: string;
};
