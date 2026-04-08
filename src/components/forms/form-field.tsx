import { cn } from "@/lib/utils/cn";

export function FormField({
  label,
  error,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  error?: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block space-y-2">
      <span className="text-sm font-medium text-slate-800">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
      <span className={cn("block min-h-5 text-xs", error ? "text-rose-600" : "text-transparent")}>
        {error ?? " "}
      </span>
    </label>
  );
}
