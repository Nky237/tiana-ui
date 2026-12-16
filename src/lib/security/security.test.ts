import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import type { AppError } from "@/lib/errors/app-error";
import { buildCsp, createNonce } from "@/lib/security/csp";
import { securityHeaders } from "@/lib/security/headers";
import { clientIp, createMemoryRateLimiter, enforceRateLimit } from "@/lib/security/rate-limit";
import { safeRedirectPath } from "@/lib/security/safe-redirect";
import { proxy } from "@/proxy";

/** Reads a policy into { directive: [values] }. */
function parseCsp(csp: string): Record<string, string[]> {
  return Object.fromEntries(
    csp.split("; ").map((part) => {
      const [name = "", ...values] = part.split(" ");
      return [name, values];
    }),
  );
}

describe("buildCsp", () => {
  const production = parseCsp(buildCsp({ nonce: "abc", isDevelopment: false, isHttps: true }));
  const development = parseCsp(buildCsp({ nonce: "abc", isDevelopment: true, isHttps: false }));

  it("allows only scripts with the nonce, and those they load", () => {
    expect(production["script-src"]).toEqual(["'self'", "'nonce-abc'", "'strict-dynamic'"]);
  });

  it("never allows inline or eval'd scripts in production", () => {
    const all = Object.values(production).flat();
    expect(production["script-src"]).not.toContain("'unsafe-inline'");
    expect(all).not.toContain("'unsafe-eval'");
  });

  it("needs the nonce for <style> elements in production", () => {
    expect(production["style-src"]).toEqual(["'self'", "'nonce-abc'"]);
  });

  it("blocks plugins, framing, foreign forms and base-tag tricks", () => {
    expect(production).toMatchObject({
      "object-src": ["'none'"],
      "frame-ancestors": ["'none'"],
      "form-action": ["'self'"],
      "base-uri": ["'self'"],
      "connect-src": ["'self'"],
    });
  });

  it("upgrades insecure requests only over HTTPS", () => {
    expect(production).toHaveProperty("upgrade-insecure-requests");
    expect(development).not.toHaveProperty("upgrade-insecure-requests");
  });

  it("relaxes only what `next dev` needs, only in development", () => {
    expect(development["script-src"]).toContain("'unsafe-eval'");
    expect(development["style-src"]).toEqual(["'self'", "'unsafe-inline'"]);
  });
});

describe("createNonce", () => {
  it("is 128 random bits, new every time", () => {
    const nonces = new Set(Array.from({ length: 100 }, () => createNonce()));
    expect(nonces.size).toBe(100);
    for (const nonce of nonces) expect(atob(nonce)).toHaveLength(16);
  });
});

describe("proxy", () => {
  it("sets the policy on the response and hands the same nonce to rendering", () => {
    const response = proxy(new NextRequest("https://example.com/about"));
    const csp = response.headers.get("Content-Security-Policy") ?? "";
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce).toBeDefined();
    // NextResponse.next passes request headers on through these response headers.
    expect(response.headers.get("x-middleware-request-x-nonce")).toBe(nonce);
    expect(response.headers.get("x-middleware-request-content-security-policy")).toBe(csp);
  });

  it("gives every request its own nonce", () => {
    const first = proxy(new NextRequest("https://example.com/")).headers.get(
      "x-middleware-request-x-nonce",
    );
    const second = proxy(new NextRequest("https://example.com/")).headers.get(
      "x-middleware-request-x-nonce",
    );
    expect(first).not.toBe(second);
  });
});

describe("securityHeaders", () => {
  const headers = Object.fromEntries(securityHeaders().map(({ key, value }) => [key, value]));

  it("sets every protective header", () => {
    expect(headers).toMatchObject({
      "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "DENY",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Resource-Policy": "same-origin",
    });
    expect(headers["Permissions-Policy"]).toContain("camera=()");
  });

  it("adds HSTS preload only when the owner opts in", () => {
    const preload = securityHeaders({ hstsPreload: true }).find(
      ({ key }) => key === "Strict-Transport-Security",
    );
    expect(preload?.value).toBe("max-age=63072000; includeSubDomains; preload");
  });
});

describe("safeRedirectPath", () => {
  it.each([
    ["/account", "/account"],
    ["/search?q=a%20b#top", "/search?q=a%20b#top"],
    ["/a/../b", "/b"],
    // An encoded newline is just text in the path; only raw control characters are refused.
    ["/%0a", "/%0a"],
  ])("keeps the site path %s", (value, expected) => {
    expect(safeRedirectPath(value)).toBe(expected);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "data:text/html,hi",
    "/\tevil",
    "account",
    "",
    undefined,
    42,
  ])("refuses %o", (value) => {
    expect(safeRedirectPath(value, "/home")).toBe("/home");
  });
});

describe("rate limiting", () => {
  it("allows up to the limit per key, then refuses until the window resets", async () => {
    let now = 0;
    const limiter = createMemoryRateLimiter({ limit: 2, windowMs: 1000, now: () => now });
    expect((await limiter.check("ip")).allowed).toBe(true);
    expect(await limiter.check("ip")).toMatchObject({ allowed: true, remaining: 0 });
    expect(await limiter.check("ip")).toMatchObject({ allowed: false, retryAfterMs: 1000 });
    expect((await limiter.check("other-ip")).allowed).toBe(true);
    now = 1000;
    expect((await limiter.check("ip")).allowed).toBe(true);
  });

  it("caps how many keys it keeps", async () => {
    const limiter = createMemoryRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 3 });
    for (const key of ["a", "b", "c", "d"]) await limiter.check(key);
    // "a" was dropped to make room, so it starts afresh.
    expect((await limiter.check("a")).allowed).toBe(true);
  });

  it("throws RATE_LIMITED with when to retry", async () => {
    const limiter = createMemoryRateLimiter({ limit: 0, windowMs: 5000, now: () => 0 });
    await expect(enforceRateLimit(limiter, "ip")).rejects.toMatchObject({
      code: "RATE_LIMITED",
      retryAfterMs: 5000,
    } satisfies Partial<AppError>);
  });

  it("finds the client IP", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe(
      "203.0.113.7",
    );
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
