"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";

import { AuthShell } from "@/components/auth/auth-shell";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useToast } from "@/components/feedback/toast-provider";
import { FormField } from "@/components/forms/form-field";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/features/auth/components/password-input";
import {
  ChangePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/auth/schemas/auth-schemas";
import {
  useAcceptStaffInvitationMutation,
  useValidateStaffInvitationQuery,
} from "@/features/auth/hooks";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { useToastError } from "@/hooks/use-toast-error";
import { APP_ROUTES } from "@/lib/constants/routes";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatDate, formatStatusLabel } from "@/lib/utils/format";

export function SetPasswordClient({ token }: { token: string }) {
  const router = useRouter();
  const hasMounted = useHasMounted();
  const validationQuery = useValidateStaffInvitationQuery(token, hasMounted);
  const acceptMutation = useAcceptStaffInvitationMutation();
  const { pushToast } = useToast();
  const showError = useToastError();
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });
  useClearFieldErrorsOnChange(form);

  async function handleSubmit(values: ChangePasswordFormValues) {
    try {
      const response = await acceptMutation.mutateAsync({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      pushToast({
        title: "Password set",
        description: response.message ?? "Your staff account is ready. You can now sign in.",
        tone: "success",
      });
      router.replace(APP_ROUTES.login);
    } catch (error) {
      showError(error, "Unable to accept invitation");
    }
  }

  return (
    <AuthShell
      title="Set Password"
      description="Review your invitation details and create a password for your staff account."
      footer={
        <p>
          Already set your password?{" "}
          <Link href={APP_ROUTES.login} className="font-semibold text-[var(--color-primary)]">
            Sign in
          </Link>
        </p>
      }
    >
      {!hasMounted ? (
        <LoadingState label="Preparing invitation..." />
      ) : !token ? (
        <ErrorState description="This invitation link is missing a token." />
      ) : validationQuery.isLoading ? (
        <LoadingState label="Validating invitation..." />
      ) : validationQuery.isError ? (
        <ErrorState
          description={getErrorMessage(
            validationQuery.error,
            "This invitation link is invalid, expired, revoked, or already used.",
          )}
          onRetry={() => validationQuery.refetch()}
        />
      ) : validationQuery.data ? (
        <div className="space-y-6">
          <Card className="shadow-none">
            <dl className="grid gap-4 text-sm md:grid-cols-2">
              <InvitationDetail label="Name" value={validationQuery.data.fullName} />
              <InvitationDetail label="Email" value={validationQuery.data.email} />
              <InvitationDetail label="Tenant" value={validationQuery.data.tenantName} />
              <InvitationDetail label="Role" value={formatStatusLabel(validationQuery.data.role)} />
              <InvitationDetail label="Expires" value={formatDate(validationQuery.data.expiresAt)} />
            </dl>
          </Card>

          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <FormField label="Password" htmlFor="set-password" error={form.formState.errors.password?.message} required>
              <PasswordInput id="set-password" autoComplete="new-password" {...form.register("password")} />
            </FormField>
            <FormField
              label="Confirm password"
              htmlFor="set-confirm-password"
              error={form.formState.errors.confirmPassword?.message}
              required
            >
              <PasswordInput id="set-confirm-password" autoComplete="new-password" {...form.register("confirmPassword")} />
            </FormField>
            <Button type="submit" loading={acceptMutation.isPending} className="w-full">
              Set password
            </Button>
          </form>
        </div>
      ) : null}
    </AuthShell>
  );
}

function useHasMounted() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

function InvitationDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</dt>
      <dd className="mt-1 font-medium text-slate-900">{value}</dd>
    </div>
  );
}
