export type UserRole = "superadmin" | "admin" | "operator";

export type Tenant = {
  id?: string;
  businessName?: string;
  ntn?: string;
  strn?: string | null;
  businessType?: string;
  province?: string;
  city?: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type User = {
  id: string;
  username: string;
  email?: string;
  fullName?: string;
  cnic?: string;
  phoneNumber?: string;
  role: UserRole;
  approved?: boolean;
  tenantId?: string | null;
  tenant?: Tenant | null;
  createdAt?: string;
  updatedAt?: string;
};

export type LoginPayload = {
  username: string;
  password: string;
  remember: boolean;
};

export type RegisterPayload = {
  username: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  ntn: string;
  strn: string;
  businessType: string;
  logo?: string;
  fullName: string;
  cnic: string;
  phoneNumber: string;
  province: string;
  city: string;
  address: string;
  role: UserRole;
};

export type ChangePasswordPayload = {
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegisterStartResponse = {
  message: string;
  registrationId: string;
  expiresInSeconds: number;
};

export type RegisterVerifyOtpPayload = {
  registrationId: string;
  otp: string;
};

export type RegisterResendOtpPayload = {
  registrationId: string;
};

export type StaffInvitationValidation = {
  email: string;
  fullName: string;
  tenantName: string;
  role: Extract<UserRole, "admin" | "operator">;
  expiresAt: string;
};

export type AcceptStaffInvitationPayload = {
  token: string;
  password: string;
  confirmPassword: string;
};

export type AuthResponse = {
  accessToken?: string;
  access_token?: string;
  token?: string;
  user?: User;
  message?: string;
};
