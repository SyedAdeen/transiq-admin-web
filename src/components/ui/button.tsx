"use client";

import { forwardRef } from "react";

import { cn } from "@/lib/utils/cn";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
};

export const buttonBaseClassName =
  "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/35 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[var(--color-primary)] text-[var(--color-canvas)] shadow-sm hover:bg-[var(--color-primary-soft)]",
  secondary: "bg-[var(--color-surface-muted)] text-[var(--color-foreground)] hover:bg-[#e3ebe6]",
  ghost: "bg-transparent text-[var(--color-muted-foreground)] hover:bg-slate-100",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
};

export function buttonVariants(variant: NonNullable<ButtonProps["variant"]> = "primary") {
  return cn(buttonBaseClassName, variants[variant]);
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, children, disabled, loading, variant = "primary", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(buttonVariants(variant), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
});
