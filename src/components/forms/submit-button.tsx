"use client";

import { Button } from "@/components/ui/button";

export function SubmitButton({
  children,
  loading,
  disabled,
  className,
}: {
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Button type="submit" loading={loading} disabled={disabled} className={className}>
      {children}
    </Button>
  );
}
