import { z } from "zod";

export const vehicleSchema = z.object({
  vehicleNumber: z.string().trim().min(1, "Vehicle number is required."),
  type: z.string().trim().min(1, "Vehicle type is required."),
  driverId: z.string().optional(),
});

export const assignDriverSchema = z.object({
  driverId: z.string().min(1, "Please select a driver."),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
export type AssignDriverFormValues = z.infer<typeof assignDriverSchema>;
