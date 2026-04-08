import { DriverEditorClient } from "@/features/drivers/components/driver-editor-client";

export default async function DriverDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DriverEditorClient driverId={id} />;
}
