"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { useToast } from "@/components/feedback/toast-provider";
import { Button } from "@/components/ui/button";
import { useChangePasswordMutation } from "@/features/auth/hooks";
import { PasswordInput } from "@/features/auth/components/password-input";
import {
  ChangePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/auth/schemas/auth-schemas";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useToastError } from "@/hooks/use-toast-error";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { APP_ROUTES } from "@/lib/constants/routes";
import { clearStoredAuth } from "@/lib/utils/auth";
import { cn } from "@/lib/utils/cn";

const navigation = [
  { label: "Dashboard", href: APP_ROUTES.dashboard },
  { label: "Staff", href: APP_ROUTES.staff, superadminOnly: true },
  { label: "Drivers", href: APP_ROUTES.drivers },
  { label: "Vehicles", href: APP_ROUTES.vehicles },
  { label: "Vehicle Types", href: APP_ROUTES.vehicleTypes },
  { label: "Bilty", href: APP_ROUTES.bilty },
  { label: "Terms & Conditions", href: APP_ROUTES.termsAndConditions },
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
  const userRole = useAuthStore((state) => state.user?.role);
  const ChangePasswordMutation = useChangePasswordMutation();
  const { pushToast } = useToast();
  const showError = useToastError();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const ChangePasswordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });
  useClearFieldErrorsOnChange(ChangePasswordForm);

  function handleLogout() {
    clearStoredAuth();
    clearSession();
    queryClient.clear();
    router.replace(APP_ROUTES.login);
  }

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsChangePasswordOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleChangePasswordSubmit(values: ChangePasswordFormValues) {
    if (!username) {
      showError(new Error("Authenticated user email is unavailable."), "Unable to reset password");
      return;
    }

    try {
      const response = await ChangePasswordMutation.mutateAsync({
        email: username,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      console.log("This is the response", response)
      pushToast({
        title: "Password updated",
        description: response.message ?? "Your password has been changed successfully.",
        tone: "success",
      });
      ChangePasswordForm.reset();
      setIsChangePasswordOpen(false);
    } catch (error) {
      showError(error, "Unable to reset password");
    }
  }

  function openChangePassword() {
    setIsMenuOpen(false);
    ChangePasswordForm.reset();
    setIsChangePasswordOpen(true);
  }

  return (
    <div className="h-screen overflow-hidden bg-[var(--color-canvas)] text-[var(--color-foreground)]">
      <div className="mx-auto grid h-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden lg:grid-cols-[280px_minmax(0,1fr)] lg:grid-rows-1">
        <aside className="border-b border-[var(--color-border)] bg-[#103d2c] px-6 py-6 text-white lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:border-b-0">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/60">Transiq</p>
            <h2 className="mt-2 text-2xl font-semibold">e-Bilty</h2>
            <p className="mt-2 text-sm leading-6 text-white/72">
              Dispatch operations, fleets, and driver records in one calm workspace.
            </p>
          </div>

          <nav className="mt-8 grid gap-2">
            {navigation.filter((item) => !item.superadminOnly || userRole === "superadmin").map((item) => {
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

        <div className="flex min-h-0 flex-col overflow-hidden lg:h-full">
          <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-white/85 px-5 py-4 backdrop-blur lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
                  Logistics Control
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {username ? `Signed in as ${username}` : "Authenticated user session"}
                </p>
              </div>
              <div ref={menuRef} className="relative">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-11 px-0"
                  aria-label="Open account menu"
                  aria-expanded={isMenuOpen}
                  onClick={() => setIsMenuOpen((value) => !value)}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none" />
                  </svg>
                </Button>
                {isMenuOpen ? (
                  <div className="absolute right-0 top-[calc(100%+0.75rem)] z-30 w-52 rounded-2xl border border-[var(--color-border)] bg-white p-2 shadow-xl">
                    <button
                      type="button"
                      onClick={openChangePassword}
                      className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-[var(--color-surface-muted)]"
                    >
                      Change password
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
      {isChangePasswordOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
          <div aria-modal="true" role="dialog" className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-slate-950">Change password</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Enter your new password to update the user account for {username ?? "this session"}.
            </p>
            <form className="mt-6 space-y-4" onSubmit={ChangePasswordForm.handleSubmit(handleChangePasswordSubmit)}>
              <FormField
                label="New password"
                htmlFor="forgot-password"
                error={ChangePasswordForm.formState.errors.password?.message}
              >
                <PasswordInput
                  id="forgot-password"
                  autoComplete="new-password"
                  {...ChangePasswordForm.register("password")}
                />
              </FormField>
              <FormField
                label="Confirm password"
                htmlFor="forgot-confirm-password"
                error={ChangePasswordForm.formState.errors.confirmPassword?.message}
              >
                <PasswordInput
                  id="forgot-confirm-password"
                  autoComplete="new-password"
                  {...ChangePasswordForm.register("confirmPassword")}
                />
              </FormField>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    ChangePasswordForm.reset();
                    setIsChangePasswordOpen(false);
                  }}
                  disabled={ChangePasswordMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={ChangePasswordMutation.isPending}>
                  Update password
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
