import { BiltyPublicPdfPage } from "@/features/bilty/components/bilty-public-pdf-page";

export default async function BiltyPublicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BiltyPublicPdfPage biltyId={id} />;
}
