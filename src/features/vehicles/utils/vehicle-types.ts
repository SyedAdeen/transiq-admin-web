import type { UserRole } from "@/features/auth/types";
import type { Vehicle } from "@/features/vehicles/types";

export function canManageVehicleTypes(role?: UserRole | null) {
  return role === "superadmin" || role === "admin";
}

export function getVehicleTypeName(vehicle: Pick<Vehicle, "type" | "vehicleType">) {
  return vehicle.vehicleType?.name || vehicle.type || "-";
}
