import { z } from "zod";

import { driverSchema } from "@/features/drivers/schemas/driver-schema";
import { stripPakPhoneNumber } from "@/lib/utils/format";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required."),
  password: z.string().min(1, "Password is required."),
  remember: z.boolean(),
});

export const registerSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
    businessName: z.string().trim().min(1, "Business name is required."),
    ntn: z.string().trim().regex(/^\d{7,13}$/, "NTN must contain 7 to 13 digits."),
    strn: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d+$/.test(value), "STRN must contain only digits."),
    businessType: z.string().trim().min(1, "Business type is required."),
    logo: z.string().trim().optional(),
    fullName: z.string().trim().min(1, "Full name is required."),
    cnic: driverSchema.shape.cnic,
    phoneNumber: z
      .string()
      .trim()
      .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
    province: z.string().trim().min(1, "Province is required."),
    city: z.string().trim().min(1, "City is required."),
    address: z.string().trim().min(1, "Address is required."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const ChangePasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ChangePasswordFormValues = z.infer<typeof ChangePasswordSchema>;
