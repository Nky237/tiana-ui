import { QueryClient } from "@tanstack/react-query";

import { isAppError, type AppErrorCode } from "@/lib/errors/app-error";

/**
 * TanStack Query settings for data the browser fetches from our own Route Handlers.
 * Retries depend on the kind of failure (pattern from pldkhoi/react-ecc-starter, adapted to
 * AppError codes): only failures that may fix themselves are retried, and only once, because
 * the server-side HTTP client has already retried the backend. See docs/adr/0014.
 */

const RETRYABLE: ReadonlySet<AppErrorCode> = new Set(["NETWORK", "TIMEOUT", "UNAVAILABLE"]);

export function shouldRetry(failureCount: number, error: unknown): boolean {
  return failureCount < 1 && isAppError(error) && RETRYABLE.has(error.code);
}

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        // Data counts as fresh for 30 s: no refetch storm when components mount together.
        staleTime: 30_000,
      },
      // Writes are never retried automatically: the user decides (and keeps their input).
      mutations: { retry: false },
    },
  });
}
