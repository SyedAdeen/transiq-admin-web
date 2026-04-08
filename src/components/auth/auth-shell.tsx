import Link from "next/link";

import { Card } from "@/components/ui/card";

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--color-canvas)] px-4 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(30,139,92,0.18),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(212,164,79,0.14),transparent_24%)]" />
      <div className="absolute inset-y-0 left-0 hidden w-1/3 border-r border-white/40 bg-[linear-gradient(180deg,rgba(15,106,67,0.95),rgba(10,63,43,0.92))] lg:block" />
      <div className="relative z-10 grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="hidden px-10 text-white lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/65">Pakistan Freight Network</p>
          <h1 className="mt-6 max-w-lg text-5xl font-semibold tracking-tight">
            Reliable admin control for bilty movement, fleets, and field drivers.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-white/72">
            Built for dispatch-heavy teams that need a calm, fast interface from booking to delivery.
          </p>
          <Link
            href="/"
            className="mt-10 inline-flex rounded-full border border-white/20 px-5 py-2 text-sm font-medium text-white/88 transition hover:bg-white/10"
          >
            View workspace
          </Link>
        </section>

        <Card className="mx-auto w-full max-w-lg rounded-[32px] p-8 lg:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">Admin Portal</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{title}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 border-t border-slate-100 pt-6 text-sm text-slate-600">{footer}</div>
        </Card>
      </div>
    </div>
  );
}
