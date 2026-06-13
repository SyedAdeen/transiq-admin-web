import type { WorkflowAssignmentSummary } from "@/features/workflow/types";

export type TermsAndConditions = {
  id: string;
  tenantId?: string;
  title: string;
  version?: number | string | null;
  clauses: string[] | string | null;
  isActive: boolean;
  approvalStatus?: string | null;
  workflowStatus?: string | null;
  workflowAssignment?: WorkflowAssignmentSummary | null;
  publishedAt?: string | null;
  supersededAt?: string | null;
  archivedAt?: string | null;
  rejectionRemarks?: string | null;
  latestRejectionRemarks?: string | null;
  reviewer?: { id?: string; fullName?: string | null; email?: string | null } | null;
  assignee?: { id?: string; fullName?: string | null; email?: string | null } | null;
  createdById?: string | null;
  updatedById?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type TermsAndConditionsPayload = {
  title: string;
  clauses: string[];
  isActive: boolean;
};
