"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  assignVehicleDriver,
  createVehicle,
  createVehicleType,
  deleteVehicle,
  deleteVehicleType,
  getVehicle,
  getVehicleTypes,
  getVehicles,
  updateVehicle,
  updateVehicleType,
} from "@/features/vehicles/api";
import type { AssignDriverPayload, VehiclePayload, VehicleTypeCreatePayload, VehicleTypeUpdatePayload } from "@/features/vehicles/types";
import { queryKeys } from "@/lib/constants/query-keys";

export function useVehiclesQuery() {
  return useQuery({
    queryKey: queryKeys.vehicles.all,
    queryFn: getVehicles,
  });
}

export function useVehicleQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.vehicles.detail(id),
    queryFn: () => getVehicle(id),
    enabled: Boolean(id),
  });
}

export function useCreateVehicleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VehiclePayload) => createVehicle(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

export function useUpdateVehicleMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VehiclePayload) => updateVehicle(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.detail(id) });
    },
  });
}

export function useAssignDriverMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AssignDriverPayload) => assignVehicleDriver(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.detail(id) });
    },
  });
}

export function useDeleteVehicleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteVehicle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

export function useVehicleTypesQuery() {
  return useQuery({
    queryKey: queryKeys.vehicleTypes.all,
    queryFn: getVehicleTypes,
  });
}

export function useCreateVehicleTypeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VehicleTypeCreatePayload) => createVehicleType(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicleTypes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

export function useUpdateVehicleTypeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: VehicleTypeUpdatePayload }) => updateVehicleType(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicleTypes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}

export function useDeleteVehicleTypeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteVehicleType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicleTypes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
    },
  });
}
