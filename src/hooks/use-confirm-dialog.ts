"use client";

import { useConfirmDialogContext } from "@/components/dialogs/confirm-dialog-provider";

export function useConfirmDialog() {
  return useConfirmDialogContext();
}
