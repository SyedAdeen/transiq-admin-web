"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createTermsAndConditions,
  deleteTermsAndConditions,
  getTermsAndConditions,
  updateTermsAndConditions,
} from "@/features/terms-and-conditions/api";
import type { TermsAndConditionsPayload } from "@/features/terms-and-conditions/types";
import { queryKeys } from "@/lib/constants/query-keys";

export function useTermsAndConditionsQuery() {
  return useQuery({
    queryKey: queryKeys.termsAndConditions.all,
    queryFn: getTermsAndConditions,
  });
}

export function useCreateTermsAndConditionsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TermsAndConditionsPayload) => createTermsAndConditions(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.termsAndConditions.all });
    },
  });
}

export function useUpdateTermsAndConditionsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TermsAndConditionsPayload }) => updateTermsAndConditions(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.termsAndConditions.all });
    },
  });
}

export function useDeleteTermsAndConditionsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTermsAndConditions(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.termsAndConditions.all });
    },
  });
}
