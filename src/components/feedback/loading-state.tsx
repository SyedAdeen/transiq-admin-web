export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-3xl border border-dashed border-[var(--color-border)] bg-white/80">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
        {label}
      </div>
    </div>
  );
}
