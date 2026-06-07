export const theme = {
  brand: {
    primary: "#0f6a43",
    primarySoft: "#1e8b5c",
    accent: "#d4a44f",
    canvas: "#f4f3ef",
    surface: "#ffffff",
    surfaceMuted: "#edf2ee",
    border: "#d9e5dc",
    foreground: "#163322",
    mutedForeground: "#607565",
  },
  state: {
    success: "#157347",
    warning: "#b7791f",
    error: "#c24139",
    info: "#2752a3",
  },
} as const;

export const statusToneMap: Record<string, string> = {
  active: "success",
  approved: "success",
  archived: "warning",
  cancelled: "error",
  created: "warning",
  delivered: "success",
  delaynode: "success",
  draft: "warning",
  inactive: "warning",
  in_transit: "info",
  pending_approval: "warning",
  pending_review: "warning",
  pending_verification: "warning",
  rejected: "error",
  suspended: "warning",
  terminated: "error",
};
