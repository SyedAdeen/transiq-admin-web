import axios from "axios";

type ErrorPayload = {
  message?: string | string[];
  error?: string;
};

export function getErrorMessage(error: unknown, fallback = "Something went wrong.") {
  if (axios.isAxiosError<ErrorPayload>(error)) {
    const payload = error.response?.data;

    if (Array.isArray(payload?.message)) {
      return payload.message.join(", ");
    }

    if (typeof payload?.message === "string") {
      return payload.message;
    }

    if (typeof payload?.error === "string") {
      return payload.error;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
