import { SetPasswordClient } from "@/features/auth/components/set-password-client";

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = Array.isArray(params.token) ? params.token[0] ?? "" : params.token ?? "";

  return <SetPasswordClient token={token} />;
}
