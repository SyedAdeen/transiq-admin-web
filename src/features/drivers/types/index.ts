export type Driver = {
  id: string;
  name: string;
  fatherName: string;
  cnic: string;
  phoneNumber: string;
  licenseNumber: string;
  createdAt?: string;
  updatedAt?: string;
};

export type DriverPayload = Omit<Driver, "id" | "createdAt" | "updatedAt">;
