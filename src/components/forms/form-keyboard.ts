"use client";

function getFocusableElements(form: HTMLFormElement) {
  return Array.from(
    form.querySelectorAll<HTMLElement>(
      [
        "input:not([type='hidden']):not([disabled]):not([readonly])",
        "select:not([disabled])",
        "textarea:not([disabled]):not([readonly])",
        "button:not([disabled]):not([type='submit'])",
      ].join(","),
    ),
  ).filter((element) => element.tabIndex !== -1 && !element.hasAttribute("aria-hidden"));
}

export function handleEnterKeyAsNextField(event: React.KeyboardEvent<HTMLFormElement>) {
  if (event.key !== "Enter" || event.nativeEvent.isComposing) {
    return;
  }

  event.preventDefault();

  const target = event.target;

  if (!(target instanceof HTMLElement)) {
    return;
  }

  const focusableElements = getFocusableElements(event.currentTarget);
  const currentIndex = focusableElements.indexOf(target);

  if (currentIndex === -1) {
    return;
  }

  const nextElement = focusableElements[currentIndex + 1];

  nextElement?.focus();
}
