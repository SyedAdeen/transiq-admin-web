import { BiltyDetailClient } from "@/features/bilty/components/bilty-detail-client";

export default async function BiltyAdminDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BiltyDetailClient biltyId={id} />;
}
