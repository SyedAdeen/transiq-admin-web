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

export type AuthResponse = {
  accessToken?: string;
  access_token?: string;
  token?: string;
  user?: User;
  message?: string;
};
