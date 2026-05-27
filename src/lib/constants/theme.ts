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
  cancelled: "error",
  created: "warning",
  delivered: "success",
  delaynode: "success",
  inactive: "warning",
  in_transit: "info",
  suspended: "warning",
  terminated: "error",
};
