import { z } from "zod";

export const driverSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  fatherName: z.string().trim().min(1, "Father name is required."),
  cnic: z.string().regex(/^\d{5}-\d{7}-\d$/, "CNIC must be in 12345-1234567-1 format."),
  phoneNumber: z.string().regex(/^03\d{9}$/, "Phone number must start with 03 and contain 11 digits."),
  licenseNumber: z.string().trim().min(1, "License number is required."),
});

export type DriverFormValues = z.infer<typeof driverSchema>;
