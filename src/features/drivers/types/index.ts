import type { WorkflowAssignmentSummary } from "@/features/workflow/types";

export type DriverGender = "MALE" | "FEMALE" | "OTHER";

export type DriverRelationType = "S_O" | "W_O" | "D_O";

export type DriverEmergencyRelation =
  | "FATHER"
  | "MOTHER"
  | "BROTHER"
  | "SISTER"
  | "SON"
  | "DAUGHTER"
  | "RELATIVE"
  | "FRIEND"
  | "OTHER";

export type DriverBloodGroup =
  | "A_POS"
  | "A_NEG"
  | "B_POS"
  | "B_NEG"
  | "AB_POS"
  | "AB_NEG"
  | "O_POS"
  | "O_NEG";

export type DriverStatus = "active" | "inactive" | "terminated" | "suspended";

export type Driver = {
  id: string;
  name: string;
  fatherName: string;
  cnic: string;
  phoneNumber: string;
  licenseNumber: string;
  idCardFrontImage?: string;
  idCardBackImage?: string;
  latestPicture?: string;
  gender?: DriverGender;
  relationType?: DriverRelationType;
  dateOfBirth?: string;
  idIssueDate?: string;
  idExpiryDate?: string;
  currentAddress?: string;
  permanentAddress?: string;
  city?: string;
  province?: string;
  emergencyContactNumber?: string;
  emergencyRelation?: DriverEmergencyRelation;
  emergencyContactName?: string;
  licenseFrontImage?: string;
  licenseBackImage?: string;
  height?: string;
  bloodGroup?: DriverBloodGroup;
  licenseIssueDate?: string;
  licenseExpiryDate?: string;
  licensingAuthority?: string;
  approvedVehicleTypes?: string[];
  companyCode?: string | null;
  employeeCode?: string | null;
  status?: DriverStatus;
  approvalStatus?: string | null;
  workflowStatus?: string | null;
  workflowAssignment?: WorkflowAssignmentSummary | null;
  reviewer?: { id?: string; fullName?: string | null; email?: string | null } | null;
  assignee?: { id?: string; fullName?: string | null; email?: string | null } | null;
  rejectionRemarks?: string | null;
  latestRejectionRemarks?: string | null;
  remarks?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type DriverPayload = {
  name: string;
  fatherName: string;
  cnic: string;
  phoneNumber: string;
  licenseNumber: string;
  idCardFrontImage: string;
  idCardBackImage: string;
  latestPicture: string;
  gender: DriverGender;
  dateOfBirth: string;
  idIssueDate: string;
  idExpiryDate: string;
  currentAddress: string;
  permanentAddress: string;
  city: string;
  province: string;
  emergencyContactNumber: string;
  emergencyRelation: DriverEmergencyRelation;
  emergencyContactName: string;
  licenseFrontImage: string;
  licenseBackImage: string;
  height: string;
  bloodGroup: DriverBloodGroup;
  licenseIssueDate: string;
  licenseExpiryDate: string;
  licensingAuthority: string;
  approvedVehicleTypes: string[];
  companyCode?: string | null;
  employeeCode?: string | null;
  status?: DriverStatus;
  remarks?: string | null;
};
