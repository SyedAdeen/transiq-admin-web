import { useEffect } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

function getPathValue(value: unknown, path?: string) {
  if (!path) {
    return undefined;
  }

  return path.split(".").reduce<unknown>((current, segment) => {
    if (current === null || current === undefined) {
      return undefined;
    }

    return (current as Record<string, unknown>)[segment];
  }, value);
}

function hasClearableValue(value: unknown) {
  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return value !== undefined && value !== null;
}

export function useClearFieldErrorsOnChange<TFieldValues extends FieldValues>(form: UseFormReturn<TFieldValues>) {
  useEffect(() => {
    const subscription = form.watch((values, { name }) => {
      if (!name) {
        return;
      }

      if (hasClearableValue(getPathValue(values, name))) {
        form.clearErrors(name as Path<TFieldValues>);
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);
}
