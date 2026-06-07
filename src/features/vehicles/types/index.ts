import type { Driver } from "@/features/drivers/types";
import type { BiltyStatus } from "@/features/bilty/types";
import type { WorkflowAssignmentSummary } from "@/features/workflow/types";

export type VehicleBiltySummary = {
  id: string;
  biltyNumber?: string | null;
  status?: BiltyStatus | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type VehicleType = {
  id: string;
  tenantId: string | null;
  name: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type Vehicle = {
  id: string;
  vehicleNumber: string;
  type?: string | null;
  vehicleTypeId?: string | null;
  vehicleType?: VehicleType | null;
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
  companyName?: string | null;
  fuelType?: "Petrol" | "Diesel" | "CNG" | "Electric" | null;
  fuelCapacity?: string | number | null;
  ready?: "yes" | "no" | null;
  approvalStatus?: string | null;
  workflowStatus?: string | null;
  workflowAssignment?: WorkflowAssignmentSummary | null;
  reviewer?: { id?: string; fullName?: string | null; email?: string | null } | null;
  assignee?: { id?: string; fullName?: string | null; email?: string | null } | null;
  rejectionRemarks?: string | null;
  latestRejectionRemarks?: string | null;
  remarks?: string | null;
  taxPaidUpTo?: string | null;
  taxPaidLifetime?: boolean | null;
  bilties?: VehicleBiltySummary[];
  createdAt?: string;
  updatedAt?: string;
};

export type VehiclePayload = {
  vehicleNumber: string;
  type?: string | null;
  vehicleTypeId: string;
  registrationCardFront?: File;
  registrationCardBack?: File;
  companyName?: string | null;
  ownerName?: string | null;
  fatherHusbandName?: string | null;
  cnic?: string | null;
  engineNumber: string;
  chassisNumber: string;
  importPurchaseDate: string;
  registrationDate: string;
  make: string;
  seatingCapacity: number;
  makerName: string;
  horsePowerCc: string;
  manufacturingYear: number;
  color: string;
  fuelType: string;
  fuelCapacity: string;
  ready: "yes" | "no";
  remarks?: string | null;
  taxPaidUpTo?: string;
  taxPaidLifetime: boolean;
};

export type AssignDriverPayload = {
  driverId: string;
};

export type VehicleTypeCreatePayload = {
  name: string;
};

export type VehicleTypeUpdatePayload = {
  name: string;
  isActive: boolean;
};
