import type { AppErrorCode } from "@/lib/errors/app-error";

/** Failures that are often temporary, so another attempt may succeed. */
export const RETRYABLE_CODES: ReadonlySet<AppErrorCode> = new Set<AppErrorCode>([
  "NETWORK",
  "TIMEOUT",
  "UNAVAILABLE",
  "RATE_LIMITED",
]);

/** Methods that do the same thing however many times they run, so retrying them is safe. */
export const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Reads a Retry-After header (seconds, or an HTTP date) as milliseconds from now.
 * Returns undefined when there is no usable value.
 */
export function parseRetryAfter(value: string | null, now: number): number | undefined {
  if (value === null || value.trim() === "") return undefined;
  if (/^\d+$/.test(value.trim())) return Number(value.trim()) * 1000;
  const date = Date.parse(value);
  if (Number.isNaN(date)) return undefined;
  return Math.max(0, date - now);
}

export type Backoff = { baseMs: number; capMs: number };

/**
 * "Full jitter" backoff (AWS Architecture Blog, 2015): a random wait between 0 and an
 * exponentially growing ceiling, so many clients don't retry in step.
 * `attempt` is the attempt that just failed, starting at 1.
 */
export function backoffDelay(attempt: number, backoff: Backoff, random: () => number): number {
  const ceiling = Math.min(backoff.capMs, backoff.baseMs * 2 ** (attempt - 1));
  return Math.floor(random() * ceiling);
}
