"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/feedback/toast-provider";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { useRegisterMutation } from "@/features/auth/hooks";
import { registerSchema, type RegisterFormValues } from "@/features/auth/schemas/auth-schemas";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useToastError } from "@/hooks/use-toast-error";

export function RegisterForm() {
  const router = useRouter();
  const { pushToast } = useToast();
  const showError = useToastError();
  const mutation = useRegisterMutation();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    try {
      await mutation.mutateAsync(values);
      pushToast({
        title: "Account created",
        description: "You can now sign in with your new credentials.",
        tone: "success",
      });
      router.replace(APP_ROUTES.login);
    } catch (error) {
      showError(error, "Unable to register");
    }
  }

  return (
    <AuthShell
      title="Create admin account"
      description="Register a secure console account for your operations team."
      footer={
        <p>
          Already have an account?{" "}
          <Link href={APP_ROUTES.login} className="font-semibold text-[var(--color-primary)]">
            Sign in
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField label="Username" htmlFor="username" error={form.formState.errors.username?.message}>
          <Input id="username" autoComplete="username" {...form.register("username")} />
        </FormField>
        <FormField label="Password" htmlFor="password" error={form.formState.errors.password?.message}>
          <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
        </FormField>
        <FormField
          label="Confirm password"
          htmlFor="confirmPassword"
          error={form.formState.errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...form.register("confirmPassword")}
          />
        </FormField>
        <SubmitButton loading={mutation.isPending} className="w-full">
          Create account
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
