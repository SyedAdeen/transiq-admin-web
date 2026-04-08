import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-[var(--color-border)] bg-white/95 p-5 shadow-[0_18px_40px_-28px_rgba(15,44,26,0.35)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
