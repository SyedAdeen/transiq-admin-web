import { z } from "zod";

export const driverSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  fatherName: z.string().trim().min(1, "Father name is required."),
  cnic: z.string().regex(/^\d{13}$/, "CNIC must be exactly 13 digits."),
  phoneNumber: z.string().trim().min(1, "Phone number is required."),
  licenseNumber: z.string().trim().min(1, "License number is required."),
});

export type DriverFormValues = z.infer<typeof driverSchema>;
