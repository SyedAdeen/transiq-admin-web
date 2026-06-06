import type { User, UserRole } from "@/features/auth/types";

export type StaffRole = Extract<UserRole, "admin" | "operator">;

export type StaffMember = User;

export type StaffInvitation = {
  id: string;
  fullName: string;
  email: string;
  username?: string | null;
  cnic: string;
  phoneNumber: string;
  role: StaffRole;
  status?: string;
  expiresAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type StaffInvitationPayload = {
  fullName: string;
  email: string;
  cnic: string;
  phoneNumber: string;
  role: StaffRole;
};
