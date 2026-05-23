export function formatDate(value?: string | Date | null) {
  if (!value) {
    return "N/A";
  }

  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatStatusLabel(value?: string | null) {
  if (!value) {
    return "Unknown";
  }

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatCnic(value?: string | null) {
  const digits = (value ?? "").replace(/\D/g, "").slice(0, 13);

  if (!digits) {
    return "";
  }

  const partOne = digits.slice(0, 5);
  const partTwo = digits.slice(5, 12);
  const partThree = digits.slice(12, 13);

  return [partOne, partTwo, partThree].filter(Boolean).join("-");
}

export function formatPakPhoneNumber(value?: string | null) {
  const digits = (value ?? "").replace(/\D/g, "").slice(0, 11);

  if (!digits) {
    return "";
  }

  if (digits === "0") {
    return digits;
  }

  if (digits === "3") {
    return "03";
  }

  if (digits.startsWith("03")) {
    return [digits.slice(0, 4), digits.slice(4)].filter(Boolean).join(" ");
  }

  if (digits.startsWith("0")) {
    return formatPakPhoneNumber(`03${digits.slice(1)}`);
  }

  if (digits.startsWith("3")) {
    return formatPakPhoneNumber(`0${digits}`);
  }

  return formatPakPhoneNumber(`03${digits}`);
}

export function stripPakPhoneNumber(value?: string | null) {
  return (value ?? "").replace(/\D/g, "").slice(0, 11);
}
