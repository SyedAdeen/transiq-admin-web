import { BiltyEditorClient } from "@/features/bilty/components/bilty-editor-client";

export default async function BiltyEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BiltyEditorClient biltyId={id} />;
}
