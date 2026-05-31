export type TermsAndConditions = {
  id: string;
  tenantId?: string;
  title: string;
  clauses: string[] | string | null;
  isActive: boolean;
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
