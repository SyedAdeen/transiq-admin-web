"use client";

import { Input } from "@/components/ui/input";

const pickerClickZoneWidth = 44;

function getDefaultMax(type?: React.HTMLInputTypeAttribute) {
  if (type === "datetime-local") {
    return "9999-12-31T23:59";
  }

  if (type === "date") {
    return "9999-12-31";
  }

  return undefined;
}

function clampYear(input: HTMLInputElement) {
  const nextValue = input.value.replace(/^(\d{4})\d+(-.*)/, "$1$2");

  if (nextValue !== input.value) {
    input.value = nextValue;
  }
}

export function DateInput({ max, onChange, onInput, onMouseDown, type, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  function handleMouseDown(event: React.MouseEvent<HTMLInputElement>) {
    onMouseDown?.(event);

    if (event.defaultPrevented || event.button !== 0 || props.disabled || props.readOnly) {
      return;
    }

    const input = event.currentTarget;
    const clickedPickerZone = event.clientX >= input.getBoundingClientRect().right - pickerClickZoneWidth;

    if (clickedPickerZone) {
      return;
    }

    event.preventDefault();
    input.focus();
  }

  function handleInput(event: React.InputEvent<HTMLInputElement>) {
    clampYear(event.currentTarget);
    onInput?.(event);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    clampYear(event.currentTarget);
    onChange?.(event);
  }

  return (
    <Input
      {...props}
      max={max ?? getDefaultMax(type)}
      onChange={handleChange}
      onInput={handleInput}
      onMouseDown={handleMouseDown}
      type={type}
    />
  );
}
