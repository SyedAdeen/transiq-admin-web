"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AuthShell } from "@/components/auth/auth-shell";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "@/features/auth/hooks";
import { PasswordInput } from "@/features/auth/components/password-input";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas/auth-schemas";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useToast } from "@/components/feedback/toast-provider";
import { useToastError } from "@/hooks/use-toast-error";
import { getErrorMessage } from "@/lib/utils/errors";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const showError = useToastError();
  const mutation = useLoginMutation();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      remember: false,
    },
  });
  useClearFieldErrorsOnChange(form);

  async function onSubmit(values: LoginFormValues) {
    try {
      await mutation.mutateAsync(values);
      pushToast({ title: "Welcome", description: "Your session is ready.", tone: "success" });
      router.replace(searchParams.get("next") ?? APP_ROUTES.dashboard);
    } catch (error) {
      const message = getErrorMessage(error);

      if (message === "Your account is pending approval.") {
        pushToast({
          title: "Account pending approval",
          description: "Your account has been created and is waiting for approval before you can sign in.",
          tone: "info",
        });
        return;
      }

      showError(error, "Unable to sign in");
    }
  }

  return (
    <AuthShell
      title="Sign in"
      description="Access drivers, fleet records, and bilty operations from a single user console."
      footer={
        <p>
          New user account?{" "}
          <Link href={APP_ROUTES.register} className="font-semibold text-[var(--color-primary)]">
            Create one
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField label="Email" htmlFor="username" error={form.formState.errors.username?.message}>
          <Input id="username" autoComplete="username" {...form.register("username")} />
        </FormField>
        <FormField label="Password" htmlFor="password" error={form.formState.errors.password?.message}>
          <PasswordInput id="password" autoComplete="current-password" {...form.register("password")} />
        </FormField>
        <label className="flex items-center gap-3 text-sm text-slate-600">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("remember")} />
          Keep me signed in on this device
        </label>
        <SubmitButton loading={mutation.isPending} className="w-full">
          Sign in
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
