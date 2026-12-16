import { AppError } from "@/lib/errors/app-error";

/**
 * Rate limiting for forms and API routes: at most `limit` requests per `windowMs` per key
 * (usually the visitor's IP). See docs/adr/0012.
 *
 * In production the main limit is a Vercel Firewall rule (no code). This in-memory limiter is
 * a second line: each server instance counts on its own, so it is exact in development and
 * tests and approximate on Vercel. A shared store (e.g. Upstash Redis) can implement the same
 * `RateLimiter` type later without changing callers.
 */

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  /** How long until the window resets. 0 when allowed. */
  retryAfterMs: number;
};

export type RateLimiter = {
  /** Async, so a shared store can implement it. */
  check: (key: string) => Promise<RateLimitResult>;
};

export type MemoryRateLimiterOptions = {
  limit: number;
  windowMs: number;
  /** Most keys kept at once, so a flood of IPs can't exhaust memory. */
  maxKeys?: number;
  now?: () => number;
};

/** A fixed window per key: simple, and good enough as a second line of defence. */
export function createMemoryRateLimiter({
  limit,
  windowMs,
  maxKeys = 10_000,
  now = Date.now,
}: MemoryRateLimiterOptions): RateLimiter {
  const windows = new Map<string, { count: number; resetAt: number }>();

  function prune(at: number) {
    for (const [key, window] of windows) if (window.resetAt <= at) windows.delete(key);
    // Still full: drop the oldest keys (Maps keep insertion order).
    for (const key of windows.keys()) {
      if (windows.size < maxKeys) break;
      windows.delete(key);
    }
  }

  return {
    check: (key) => {
      const at = now();
      let window = windows.get(key);
      if (!window || window.resetAt <= at) {
        if (windows.size >= maxKeys) prune(at);
        window = { count: 0, resetAt: at + windowMs };
        windows.set(key, window);
      }
      window.count++;
      const allowed = window.count <= limit;
      return Promise.resolve({
        allowed,
        remaining: Math.max(0, limit - window.count),
        retryAfterMs: allowed ? 0 : window.resetAt - at,
      });
    },
  };
}

/** For Server Actions and Route Handlers: throws RATE_LIMITED, with when to retry. */
export async function enforceRateLimit(limiter: RateLimiter, key: string): Promise<void> {
  const result = await limiter.check(key);
  if (!result.allowed) {
    throw new AppError("RATE_LIMITED", `Rate limit reached for ${key}.`, {
      retryAfterMs: result.retryAfterMs,
    });
  }
}

/**
 * The visitor's IP, as the key to limit by. On Vercel, x-forwarded-for is set by the platform
 * and its first entry is the client. Elsewhere it can be forged, so put a trusted proxy in front.
 */
export function clientIp(headers: Headers): string {
  // Empty values count as missing, so check for text, not just presence.
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
