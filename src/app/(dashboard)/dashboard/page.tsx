import Link from "next/link";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

const quickLinks = [
  {
    title: "Drivers",
    description: "Create, update, and keep driver identity records current.",
    href: APP_ROUTES.drivers,
  },
  {
    title: "Vehicles",
    description: "Track fleet assignments and keep driver pairing clean.",
    href: APP_ROUTES.vehicles,
  },
  {
    title: "Bilty",
    description: "Manage route movement and shipment status from issue to delivery.",
    href: APP_ROUTES.bilty,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operations overview"
        title="Admin dashboard"
        description="A focused overview of logistics operations with quick access to the modules your dispatch team uses every day."
      />

      <section className="grid gap-4 md:grid-cols-3">
        {quickLinks.map((item) => (
          <Card key={item.title} className="flex flex-col">
            <p className="text-sm font-semibold text-[var(--color-primary)]">{item.title}</p>
            <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{item.description}</p>
            <Link href={item.href} className="mt-5 text-sm font-semibold text-slate-950">
              Open module
            </Link>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Today&apos;s operational posture</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Metric label="Driver records" value="Managed live" />
            <Metric label="Fleet assignments" value="Synced to API" />
            <Metric label="Shipment status" value="Ready to track" />
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-slate-950">Recent activity</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            The current backend contract does not expose recent activity yet, so this space is reserved for shipment and assignment events once that endpoint is available.
          </p>
        </Card>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-3 text-xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
