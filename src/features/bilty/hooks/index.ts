"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createBilty,
  getAvailableBiltyDrivers,
  getAvailableBiltyVehicles,
  getBilties,
  getBilty,
  getNextBiltyNumber,
  getTransportDetailsOptions,
  updateBilty,
  updateBiltyStatus,
} from "@/features/bilty/api";
import type { CreateBiltyPayload, UpdateBiltyStatusPayload } from "@/features/bilty/types";
import { queryKeys } from "@/lib/constants/query-keys";

export function useBiltiesQuery() {
  return useQuery({
    queryKey: queryKeys.bilty.all,
    queryFn: getBilties,
  });
}

export function useBiltyQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.bilty.detail(id),
    queryFn: () => getBilty(id),
    enabled: Boolean(id),
  });
}

export function useCreateBiltyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBiltyPayload) => createBilty(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bilty.all });
    },
  });
}

export function useUpdateBiltyMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBiltyPayload) => updateBilty(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bilty.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.bilty.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.workflow.detail("BILTY", id) });
    },
  });
}

export function useNextBiltyNumberQuery() {
  return useQuery({
    queryKey: queryKeys.bilty.nextNumber,
    queryFn: getNextBiltyNumber,
  });
}

export function useAvailableBiltyDriversQuery() {
  return useQuery({
    queryKey: queryKeys.bilty.availableDrivers,
    queryFn: getAvailableBiltyDrivers,
  });
}

export function useAvailableBiltyVehiclesQuery() {
  return useQuery({
    queryKey: queryKeys.bilty.availableVehicles,
    queryFn: getAvailableBiltyVehicles,
  });
}

export function useTransportDetailsOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.transportDetails.options,
    queryFn: getTransportDetailsOptions,
  });
}

export function useUpdateBiltyStatusMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateBiltyStatusPayload) => updateBiltyStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bilty.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.bilty.detail(id) });
    },
  });
}
