import { VehicleDetailClient } from "@/features/vehicles/components/vehicle-detail-client";

export default async function VehicleDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VehicleDetailClient vehicleId={id} />;
}
