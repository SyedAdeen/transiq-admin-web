export type AuthUser = {
  id?: string;
  username: string;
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
  user?: AuthUser;
  message?: string;
};
