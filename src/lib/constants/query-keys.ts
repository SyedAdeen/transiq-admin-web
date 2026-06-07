export const queryKeys = {
  auth: {
    profile: ["auth", "profile"] as const,
    staffInvitation: (token: string) => ["auth", "staff-invitation", token] as const,
  },
  dashboard: {
    overview: ["dashboard", "overview"] as const,
  },
  drivers: {
    all: ["drivers"] as const,
    detail: (id: string) => ["drivers", id] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    detail: (id: string) => ["vehicles", id] as const,
  },
  vehicleTypes: {
    all: ["vehicle-types"] as const,
  },
  bilty: {
    all: ["bilty"] as const,
    availableDrivers: ["bilty", "available-drivers"] as const,
    availableVehicles: ["bilty", "available-vehicles"] as const,
    detail: (id: string) => ["bilty", id] as const,
    nextNumber: ["bilty", "next-number"] as const,
  },
  transportDetails: {
    options: ["transport-details", "options"] as const,
  },
  termsAndConditions: {
    all: ["terms-and-conditions"] as const,
  },
  workflow: {
    reviewers: (entityType?: string, stage?: string) => ["workflow", "reviewers", entityType ?? "ALL", stage ?? "ALL"] as const,
    detail: (entityType: string, entityId: string) => ["workflow", entityType, entityId] as const,
    myReviews: (filters?: Record<string, unknown>) => ["workflow", "my-reviews", filters ?? {}] as const,
  },
  notifications: {
    all: (filters?: Record<string, unknown>) => ["notifications", filters ?? {}] as const,
    unreadCount: ["notifications", "unread-count"] as const,
  },
  staff: {
    active: ["staff", "active"] as const,
    invitations: ["staff", "invitations"] as const,
  },
} as const;
