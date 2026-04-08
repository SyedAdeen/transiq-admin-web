"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createDriver, deleteDriver, getDriver, getDrivers, updateDriver } from "@/features/drivers/api";
import type { DriverPayload } from "@/features/drivers/types";
import { queryKeys } from "@/lib/constants/query-keys";

export function useDriversQuery() {
  return useQuery({
    queryKey: queryKeys.drivers.all,
    queryFn: getDrivers,
  });
}

export function useDriverQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.drivers.detail(id),
    queryFn: () => getDriver(id),
    enabled: Boolean(id),
  });
}

export function useCreateDriverMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DriverPayload) => createDriver(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
    },
  });
}

export function useUpdateDriverMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DriverPayload) => updateDriver(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.detail(id) });
    },
  });
}

export function useDeleteDriverMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDriver(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
    },
  });
}
