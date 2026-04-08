"use client";

import { Button } from "@/components/ui/button";

export function SubmitButton({
  children,
  loading,
  className,
}: {
  children: React.ReactNode;
  loading?: boolean;
  className?: string;
}) {
  return (
    <Button type="submit" loading={loading} className={className}>
      {children}
    </Button>
  );
}
