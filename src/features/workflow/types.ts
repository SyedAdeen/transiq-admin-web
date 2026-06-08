export type ApprovalStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "ARCHIVED";

export type BiltyWorkflowStatus =
  | "DRAFT"
  | "PENDING_VERIFICATION"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | string;

export type ReviewEntityType = "DRIVER" | "VEHICLE" | "TERMS_AND_CONDITIONS" | "BILTY";
export type ReviewStage = "REVIEW" | "VERIFY" | "APPROVE";
export type ReviewTaskStatus = "PENDING" | "COMPLETED" | "APPROVED" | "REJECTED" | "CANCELLED" | string;

export type Reviewer = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export type WorkflowActor = {
  id?: string;
  fullName?: string | null;
  email?: string | null;
  role?: string | null;
};

export type WorkflowTask = {
  id?: string;
  entityType?: ReviewEntityType;
  entityId?: string;
  stage?: ReviewStage;
  status?: ReviewTaskStatus;
  requestedBy?: WorkflowActor | string | null;
  assignedTo?: WorkflowActor | string | null;
  reviewer?: WorkflowActor | string | null;
  verifier?: WorkflowActor | string | null;
  approver?: WorkflowActor | string | null;
  remarks?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type WorkflowAssignmentSummary = {
  currentAssignee?: (WorkflowTask & { assignedTo?: WorkflowActor | null }) | null;
  currentVerifier?: (WorkflowTask & { assignedTo?: WorkflowActor | null }) | null;
  currentApprover?: (WorkflowTask & { assignedTo?: WorkflowActor | null }) | null;
  pendingTasks?: Array<WorkflowTask & { assignedTo?: WorkflowActor | null }>;
};

export type WorkflowTimelineItem = WorkflowTask & {
  action?: string | null;
  title?: string | null;
};

export type WorkflowActions = Partial<
  Record<
    | "submit"
    | "resubmit"
    | "approve"
    | "reject"
    | "archive"
    | "verify"
    | "cancel"
    | "canEdit"
    | "canSubmit"
    | "canVerifyAndRequestApproval"
    | "canVerify"
    | "canApprove"
    | "canReject"
    | "canDelete"
    | "canArchive"
    | "canCancel",
    boolean
  >
> & {
  submitMode?: "VERIFY" | "APPROVE" | null;
};

export type WorkflowDetail = {
  currentStage?: ReviewStage | string | null;
  currentTask?: WorkflowTask | null;
  timeline?: WorkflowTimelineItem[];
  actions?: WorkflowActions | string[];
};

export type BiltyWorkflowSubmitPayload =
  | { verifierId: string; approverId?: never }
  | { approverId: string; verifierId?: never };

export type BiltyVerifyPayload = {
  approverId: string;
  remarks?: string;
};

export type BiltyWorkflowMutationResponse<TBilty = unknown> = {
  bilty: TBilty;
  workflow: WorkflowDetail;
};

export type MyReviewItem = {
  id: string;
  entityType: ReviewEntityType;
  entityId: string;
  stage: ReviewStage;
  status: ReviewTaskStatus;
  requestedBy?: WorkflowActor | string | null;
  entitySummary?: string | Record<string, unknown> | null;
  createdAt?: string | null;
};

export type Pagination = {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
};

export type PaginatedResponse<T> = {
  items: T[];
  pagination?: Pagination;
};

export type MyReviewsFilters = {
  entityType?: ReviewEntityType | "";
  stage?: ReviewStage | "";
  status?: string;
  page?: number;
  limit?: number;
};

export type NotificationItem = {
  id: string;
  title?: string | null;
  message?: string | null;
  type?: string | null;
  entityType?: ReviewEntityType | string | null;
  entityId?: string | null;
  actionUrl?: string | null;
  read?: boolean;
  isRead?: boolean;
  createdAt?: string | null;
};

export type NotificationsResponse = {
  items: NotificationItem[];
  unreadCount: number;
  pagination?: Pagination;
};

export type NotificationsFilters = {
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
  type?: string;
  entityType?: ReviewEntityType | "";
};
