"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useToast } from "@/components/feedback/toast-provider";
import { FormField } from "@/components/forms/form-field";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAuthStore } from "@/features/auth/store/auth-store";
import {
  useCreateStaffInvitationMutation,
  useRevokeStaffInvitationMutation,
  useResendStaffInvitationMutation,
  useStaffInvitationsQuery,
  useStaffQuery,
} from "@/features/staff/hooks";
import type { StaffInvitation, StaffInvitationPayload, StaffMember } from "@/features/staff/types";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { useToastError } from "@/hooks/use-toast-error";
import { getErrorMessage } from "@/lib/utils/errors";
import { formatCnic, formatDate, formatPakPhoneNumber, formatStatusLabel, stripPakPhoneNumber } from "@/lib/utils/format";

const staffInvitationSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required."),
  email: z.string().trim().email("Please enter a valid email address."),
  cnic: z
    .string()
    .trim()
    .regex(/^\d{5}-?\d{7}-?\d{1}$/, "CNIC must contain 13 digits."),
  phoneNumber: z
    .string()
    .trim()
    .refine((value) => /^03\d{9}$/.test(stripPakPhoneNumber(value)), "Phone number must start with 03 and contain 11 digits."),
  role: z.enum(["admin", "operator"], "Role must be Admin or Operator."),
});

type StaffInvitationFormValues = z.infer<typeof staffInvitationSchema>;

export function StaffPageClient() {
  const userRole = useAuthStore((state) => state.user?.role);
  const staffQuery = useStaffQuery();
  const invitationsQuery = useStaffInvitationsQuery();
  const createMutation = useCreateStaffInvitationMutation();
  const resendMutation = useResendStaffInvitationMutation();
  const revokeMutation = useRevokeStaffInvitationMutation();
  const { confirm } = useConfirmDialog();
  const { pushToast } = useToast();
  const showError = useToastError();
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const sortedStaff = useMemo(
    () =>
      [...(staffQuery.data ?? [])].sort((first, second) =>
        (first.fullName ?? first.username).localeCompare(second.fullName ?? second.username),
      ),
    [staffQuery.data],
  );
  const sortedInvitations = useMemo(
    () =>
      [...(invitationsQuery.data ?? [])].sort(
        (first, second) => new Date(second.createdAt ?? 0).getTime() - new Date(first.createdAt ?? 0).getTime(),
      ),
    [invitationsQuery.data],
  );

  async function handleInvite(values: StaffInvitationFormValues) {
    const payload: StaffInvitationPayload = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      cnic: values.cnic.replace(/\D/g, ""),
      phoneNumber: stripPakPhoneNumber(values.phoneNumber),
      role: values.role,
    };

    try {
      await createMutation.mutateAsync(payload);
      pushToast({ title: "Staff invitation sent", tone: "success" });
      setIsInviteOpen(false);
    } catch (error) {
      showError(error, "Unable to invite staff");
    }
  }

  async function handleResend(invitation: StaffInvitation) {
    try {
      await resendMutation.mutateAsync(invitation.id);
      pushToast({ title: "Invitation resent", tone: "success" });
    } catch (error) {
      showError(error, "Unable to resend invitation");
    }
  }

  async function handleRevoke(invitation: StaffInvitation) {
    const accepted = await confirm({
      title: `Revoke invitation for ${invitation.fullName}?`,
      description: "This invitation link will no longer be usable.",
      confirmLabel: "Revoke",
      tone: "danger",
    });

    if (!accepted) {
      return;
    }

    try {
      await revokeMutation.mutateAsync(invitation.id);
      pushToast({ title: "Invitation revoked", tone: "success" });
    } catch (error) {
      showError(error, "Unable to revoke invitation");
    }
  }

  if (userRole !== "superadmin") {
    return <ErrorState description="Only Super Admin users can manage staff." />;
  }

  if (staffQuery.isLoading || invitationsQuery.isLoading) {
    return <LoadingState label="Loading staff..." />;
  }

  if (staffQuery.isError) {
    return <ErrorState description={getErrorMessage(staffQuery.error)} onRetry={() => staffQuery.refetch()} />;
  }

  if (invitationsQuery.isError) {
    return <ErrorState description={getErrorMessage(invitationsQuery.error)} onRetry={() => invitationsQuery.refetch()} />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Tenant access"
        title="Staff"
        description="Invite tenant staff and review active users without changing backend-owned approval or tenant fields."
        actions={
          <Button type="button" onClick={() => setIsInviteOpen(true)}>
            Invite Staff
          </Button>
        }
      />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Active staff</h2>
        <DataTable
          data={sortedStaff}
          rowKey={(staff) => staff.id}
          empty={
            <EmptyState
              title="No active staff"
              description="Approved tenant staff will appear here after they accept invitations and become active."
            />
          }
          columns={[
            { key: "name", header: "Name", render: (staff) => <StaffIdentity staff={staff} /> },
            { key: "role", header: "Role", render: (staff) => formatStatusLabel(staff.role) },
            { key: "cnic", header: "CNIC", render: (staff) => formatCnic(staff.cnic) || "N/A" },
            { key: "phone", header: "Phone", render: (staff) => formatPakPhoneNumber(staff.phoneNumber) || "N/A" },
            {
              key: "status",
              header: "Status",
              render: (staff) => (
                <span className={staff.approved === false ? "font-medium text-amber-700" : "font-medium text-emerald-700"}>
                  {staff.approved === false ? "Pending approval" : "Active"}
                </span>
              ),
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Pending invitations</h2>
        <DataTable
          data={sortedInvitations}
          rowKey={(invitation) => invitation.id}
          empty={
            <EmptyState
              title="No pending invitations"
              description="Staff invitations that have not been accepted yet will appear here."
            />
          }
          columns={[
            { key: "name", header: "Name", render: (invitation) => <InvitationIdentity invitation={invitation} /> },
            { key: "role", header: "Role", render: (invitation) => formatStatusLabel(invitation.role) },
            { key: "cnic", header: "CNIC", render: (invitation) => formatCnic(invitation.cnic) || "N/A" },
            { key: "phone", header: "Phone", render: (invitation) => formatPakPhoneNumber(invitation.phoneNumber) || "N/A" },
            {
              key: "expires",
              header: "Expires",
              render: (invitation) => formatDate(invitation.expiresAt),
            },
            {
              key: "actions",
              header: "Actions",
              render: (invitation) => (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="font-medium text-[var(--color-primary)] disabled:text-slate-400"
                    onClick={() => handleResend(invitation)}
                    disabled={resendMutation.isPending || revokeMutation.isPending}
                  >
                    Resend
                  </button>
                  <button
                    type="button"
                    className="font-medium text-rose-600 disabled:text-slate-400"
                    onClick={() => handleRevoke(invitation)}
                    disabled={resendMutation.isPending || revokeMutation.isPending}
                  >
                    Revoke
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>

      {isInviteOpen ? (
        <StaffInvitationDialog
          loading={createMutation.isPending}
          onCancel={() => setIsInviteOpen(false)}
          onSubmit={handleInvite}
        />
      ) : null}
    </div>
  );
}

function StaffIdentity({ staff }: { staff: StaffMember }) {
  return (
    <div>
      <strong className="text-slate-950">{staff.fullName ?? staff.username}</strong>
      <p className="mt-1 text-xs text-slate-500">{staff.email ?? staff.username}</p>
    </div>
  );
}

function InvitationIdentity({ invitation }: { invitation: StaffInvitation }) {
  return (
    <div>
      <strong className="text-slate-950">{invitation.fullName}</strong>
      <p className="mt-1 text-xs text-slate-500">{invitation.email}</p>
      {invitation.status ? <p className="mt-1 text-xs text-slate-500">{formatStatusLabel(invitation.status)}</p> : null}
    </div>
  );
}

function StaffInvitationDialog({
  loading,
  onCancel,
  onSubmit,
}: {
  loading: boolean;
  onCancel: () => void;
  onSubmit: (values: StaffInvitationFormValues) => Promise<void>;
}) {
  const form = useForm<StaffInvitationFormValues>({
    resolver: zodResolver(staffInvitationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      cnic: "",
      phoneNumber: "",
      role: "operator",
    },
  });
  useClearFieldErrorsOnChange(form);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div aria-modal="true" role="dialog" className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-slate-950">Invite staff</h2>

        <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Full name" htmlFor="staff-full-name" error={form.formState.errors.fullName?.message} required>
              <Input id="staff-full-name" {...form.register("fullName")} />
            </FormField>
            <FormField label="Email" htmlFor="staff-email" error={form.formState.errors.email?.message} required>
              <Input id="staff-email" type="email" autoComplete="email" {...form.register("email")} />
            </FormField>
            <FormField label="Role" htmlFor="staff-role" error={form.formState.errors.role?.message} required>
              <Select id="staff-role" {...form.register("role")}>
                <option value="operator">Operator</option>
                <option value="admin">Admin</option>
              </Select>
            </FormField>
            <FormField label="CNIC" htmlFor="staff-cnic" error={form.formState.errors.cnic?.message} required>
              <Input
                id="staff-cnic"
                inputMode="numeric"
                placeholder="12345-1234567-1"
                {...form.register("cnic", {
                  onChange: (event) => {
                    form.setValue("cnic", formatCnic(event.target.value), { shouldDirty: true });
                  },
                })}
              />
            </FormField>
            <FormField label="Phone number" htmlFor="staff-phone" error={form.formState.errors.phoneNumber?.message} required>
              <Input
                id="staff-phone"
                inputMode="tel"
                maxLength={13}
                placeholder="0300 1234567"
                {...form.register("phoneNumber", {
                  onChange: (event) => {
                    form.setValue("phoneNumber", formatPakPhoneNumber(event.target.value), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  },
                })}
              />
            </FormField>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Send invitation
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
