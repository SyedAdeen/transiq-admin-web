import { VehicleEditorClient } from "@/features/vehicles/components/vehicle-editor-client";

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VehicleEditorClient vehicleId={id} />;
}
