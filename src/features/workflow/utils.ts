import type { ReviewEntityType, WorkflowActions, WorkflowActor, WorkflowAssignmentSummary } from "@/features/workflow/types";

export const resourceByEntityType: Record<Exclude<ReviewEntityType, "BILTY">, string> = {
  DRIVER: "drivers",
  VEHICLE: "vehicles",
  TERMS_AND_CONDITIONS: "terms-and-conditions",
};

export function getWorkflowAction(actions: WorkflowActions | string[] | undefined, action: keyof WorkflowActions) {
  if (Array.isArray(actions)) {
    return actions.includes(action);
  }

  if (!actions) {
    return true;
  }

  const backendActionMap: Partial<Record<keyof WorkflowActions, keyof WorkflowActions>> = {
    submit: "canSubmit",
    resubmit: "canSubmit",
    verify: "canVerify",
    approve: "canApprove",
    reject: "canReject",
    archive: "canArchive",
    cancel: "canCancel",
  };
  const backendAction = backendActionMap[action];

  if (backendAction && actions[backendAction] !== undefined) {
    return actions[backendAction] !== false;
  }

  if (action === "archive" && actions.canDelete !== undefined) {
    return actions.canDelete !== false;
  }

  return actions[action] !== false;
}

export function formatActorName(actor?: WorkflowActor | string | null) {
  if (!actor) {
    return "N/A";
  }

  if (typeof actor === "string") {
    return actor;
  }

  return actor.fullName || actor.email || actor.id || "N/A";
}

export function getWorkflowAssignee(record?: { workflowAssignment?: WorkflowAssignmentSummary | null; assignee?: WorkflowActor | null; reviewer?: WorkflowActor | null }) {
  return record?.workflowAssignment?.currentAssignee?.assignedTo ?? record?.assignee ?? record?.reviewer ?? null;
}

export function getWorkflowAssigneeId(record?: { workflowAssignment?: WorkflowAssignmentSummary | null }) {
  return record?.workflowAssignment?.currentAssignee?.assignedTo?.id ?? "";
}

export function getEntityHref(entityType: ReviewEntityType | string, entityId: string) {
  if (entityType === "DRIVER") {
    return `/drivers/${entityId}`;
  }

  if (entityType === "VEHICLE") {
    return `/vehicles/${entityId}`;
  }

  if (entityType === "BILTY") {
    return `/bilty/${entityId}`;
  }

  return `/terms-and-conditions/${entityId}`;
}

export function formatEntitySummary(value?: string | Record<string, unknown> | null) {
  if (!value) {
    return "N/A";
  }

  if (typeof value === "string") {
    return value;
  }

  const preferred = ["title", "name", "biltyNumber", "vehicleNumber", "summary"]
    .map((key) => value[key])
    .find((item): item is string => typeof item === "string" && item.trim().length > 0);

  return preferred ?? JSON.stringify(value);
}

export function getEntitySummaryTitle(value?: string | Record<string, unknown> | null) {
  if (!value) {
    return "N/A";
  }

  if (typeof value === "string") {
    return value;
  }

  return String(value.title ?? value.name ?? value.biltyNumber ?? value.vehicleNumber ?? value.summary ?? "N/A");
}

export function getEntitySummarySubtitle(value?: string | Record<string, unknown> | null) {
  if (!value || typeof value === "string") {
    return "";
  }

  const subtitle = value.subtitle ?? value.type ?? value.status;
  return typeof subtitle === "string" ? subtitle : "";
}
