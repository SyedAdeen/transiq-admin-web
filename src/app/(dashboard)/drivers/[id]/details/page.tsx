import { DriverDetailClient } from "@/features/drivers/components/driver-detail-client";

export default async function DriverDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DriverDetailClient driverId={id} />;
}
