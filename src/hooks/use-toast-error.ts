"use client";

import { useCallback } from "react";

import { useToast } from "@/components/feedback/toast-provider";
import { getErrorMessage } from "@/lib/utils/errors";

export function useToastError() {
  const { pushToast } = useToast();

  return useCallback(
    (error: unknown, title = "Request failed") => {
      pushToast({
        title,
        description: getErrorMessage(error),
        tone: "error",
      });
    },
    [pushToast],
  );
}
