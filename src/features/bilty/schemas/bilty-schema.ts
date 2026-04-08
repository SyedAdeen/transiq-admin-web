import { z } from "zod";

export const biltySchema = z.object({
  vehicleId: z.string().min(1, "Vehicle is required."),
  driverId: z.string().min(1, "Driver is required."),
  origin: z.string().trim().min(1, "Origin is required."),
  destination: z.string().trim().min(1, "Destination is required."),
  route: z.string().trim().min(1, "Route is required."),
});

export const biltyStatusSchema = z.object({
  status: z.string().trim().min(1, "Status is required."),
});

export type BiltyFormValues = z.infer<typeof biltySchema>;
export type BiltyStatusFormValues = z.infer<typeof biltyStatusSchema>;
