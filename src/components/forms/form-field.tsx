import { cn } from "@/lib/utils/cn";

export function FormField({
  label,
  required,
  error,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="block space-y-2">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-800">
        {label}
        {required ? <span className="ml-0.5 text-rose-600">*</span> : null}
      </label>
      {children}
      {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
      <span className={cn("block min-h-5 text-xs", error ? "text-rose-600" : "text-transparent")}>
        {error ?? " "}
      </span>
    </div>
  );
}
