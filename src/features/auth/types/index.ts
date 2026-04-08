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
};

export type AuthResponse = {
  accessToken?: string;
  access_token?: string;
  token?: string;
  user?: AuthUser;
};
