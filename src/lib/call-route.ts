import { AppError, deserializeAppError, isSerializedAppError } from "@/lib/errors/app-error";

import type { ZodType } from "zod";

/** Only a browser knows; elsewhere (Node, tests) `navigator.onLine` is missing, not false. */
function isOffline(): boolean {
  return typeof navigator !== "undefined" && "onLine" in navigator && !navigator.onLine;
}

/**
 * The browser's way to call OUR OWN Route Handlers (e.g. from TanStack Query). It is not a
 * second HTTP client: no backend URL, no tokens, no retry settings — those live only in the
 * server-side client (ADR 0005, ADR 0011). Failures come back as the same AppError codes.
 */
export async function callRoute<T>(
  path: `/api/${string}`,
  options: {
    schema: ZodType<T>;
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    /** Sent as JSON. */
    json?: unknown;
    signal?: AbortSignal;
  },
): Promise<T> {
  if (isOffline()) {
    throw new AppError("OFFLINE", "The browser is offline.");
  }

  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(options.json === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(options.json === undefined ? {} : { body: JSON.stringify(options.json) }),
      ...(options.signal ? { signal: options.signal } : {}),
    });
  } catch (error) {
    if (options.signal?.aborted) throw new AppError("ABORTED", "Cancelled.", { cause: error });
    const offline = isOffline();
    throw new AppError(offline ? "OFFLINE" : "NETWORK", "The request got no response.", {
      cause: error,
    });
  }

  const body: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    if (isSerializedAppError(body)) throw deserializeAppError(body, response.status);
    throw new AppError("UNKNOWN", `Route answered ${String(response.status)}.`, {
      status: response.status,
    });
  }

  const result = options.schema.safeParse(body);
  if (!result.success) {
    throw new AppError("INVALID_RESPONSE", "Unexpected response shape.", { cause: result.error });
  }
  return result.data;
}
