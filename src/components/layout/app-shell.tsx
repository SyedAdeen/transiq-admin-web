"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { APP_ROUTES } from "@/lib/constants/routes";
import { clearStoredAuth } from "@/lib/utils/auth";
import { cn } from "@/lib/utils/cn";

const navigation = [
  { label: "Dashboard", href: APP_ROUTES.dashboard },
  { label: "Drivers", href: APP_ROUTES.drivers },
  { label: "Vehicles", href: APP_ROUTES.vehicles },
  { label: "Bilty", href: APP_ROUTES.bilty },
];

export function AppShell({
  children,
  username,
}: {
  children: React.ReactNode;
  username?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  function handleLogout() {
    clearStoredAuth();
    clearSession();
    queryClient.clear();
    router.replace(APP_ROUTES.login);
  }

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-foreground)]">
      <div className="mx-auto grid min-h-screen lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-[var(--color-border)] bg-[#103d2c] px-6 py-6 text-white lg:border-r lg:border-b-0">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/60">Transiq</p>
            <h2 className="mt-2 text-2xl font-semibold">e-Bilty Admin</h2>
            <p className="mt-2 text-sm leading-6 text-white/72">
              Dispatch operations, fleets, and driver records in one calm workspace.
            </p>
          </div>

          <nav className="mt-8 grid gap-2">
            {navigation.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm font-medium transition",
                    active
                      ? "bg-[#f2ead7] !text-[var(--color-foreground)] shadow-sm ring-1 ring-black/5"
                      : "text-white/72 hover:bg-white/10 hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-white/85 px-5 py-4 backdrop-blur lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
                  Logistics Control
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {username ? `Signed in as ${username}` : "Authenticated admin session"}
                </p>
              </div>
              <Button variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </header>

          <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
