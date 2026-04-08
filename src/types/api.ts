export type ApiEnvelope<T> =
  | T
  | {
      data?: T;
      items?: T;
      result?: T;
      message?: string | string[];
    };

export function unwrapApiData<T>(payload: ApiEnvelope<T>): T {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    if ("data" in payload && payload.data !== undefined) {
      return payload.data;
    }

    if ("items" in payload && payload.items !== undefined) {
      return payload.items;
    }

    if ("result" in payload && payload.result !== undefined) {
      return payload.result;
    }
  }

  return payload as T;
}
