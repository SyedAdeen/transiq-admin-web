import type { UserRole } from "@/features/auth/types";

export function canManageTermsAndConditions(role?: UserRole | null) {
  return role === "superadmin" || role === "admin" || role === "operator";
}

export function normalizeTermsClauses(clauses: string[] | string | null | undefined) {
  if (Array.isArray(clauses)) {
    return clauses.map((clause) => clause.trim()).filter(Boolean);
  }

  if (typeof clauses !== "string") {
    return [];
  }

  const trimmed = clauses.trim();

  if (!trimmed) {
    return [];
  }

  try {
    const parsed = JSON.parse(trimmed) as unknown;

    if (Array.isArray(parsed)) {
      return parsed.map((clause) => String(clause).trim()).filter(Boolean);
    }
  } catch {
    // Some older records may store clauses as plain newline text.
  }

  return trimmed
    .split(/\r?\n/)
    .map((clause) => clause.trim())
    .filter(Boolean);
}

export function parseTermsClausesInput(value: string) {
  return value
    .split(/\r?\n/)
    .map((clause) => clause.replace(/^\s*[-*]\s*/, "").trim())
    .filter(Boolean);
}

export function termsClausesToText(clauses: string[] | string | null | undefined) {
  return normalizeTermsClauses(clauses).join("\n");
}
