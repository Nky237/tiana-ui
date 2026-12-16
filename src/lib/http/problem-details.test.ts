import { describe, expect, it } from "vitest";

import { codeForStatus, problemDetailsMapper } from "@/lib/http/problem-details";
import { backoffDelay, parseRetryAfter } from "@/lib/http/retry";

const NOW = Date.parse("2026-12-16T10:00:00Z");

describe("codeForStatus", () => {
  it.each([
    [400, "VALIDATION"],
    [422, "VALIDATION"],
    [401, "UNAUTHENTICATED"],
    [403, "FORBIDDEN"],
    [404, "NOT_FOUND"],
    [410, "NOT_FOUND"],
    [409, "CONFLICT"],
    [412, "CONFLICT"],
    [408, "TIMEOUT"],
    [504, "TIMEOUT"],
    [429, "RATE_LIMITED"],
    [502, "UNAVAILABLE"],
    [503, "UNAVAILABLE"],
    [500, "UPSTREAM"],
    [501, "UPSTREAM"],
    [418, "UNKNOWN"],
  ] as const)("%i → %s", (status, code) => {
    expect(codeForStatus(status)).toBe(code);
  });
});

describe("problemDetailsMapper", () => {
  const map = (body: unknown, status = 422, headers: HeadersInit = {}) =>
    problemDetailsMapper({ email_address: "email" })(
      new Response(null, { status, headers }),
      body,
      NOW,
    );

  it("reads a list of errors with JSON pointers, renaming backend fields", () => {
    const error = map({
      errors: [
        { pointer: "#/email_address", detail: "Already registered" },
        { pointer: "/address/city", detail: "Required" },
      ],
    });
    expect(error.fieldErrors).toEqual({ email: "Already registered", "address.city": "Required" });
  });

  it("reads `field` + `message` lists and keeps the first message per field", () => {
    const error = map({
      errors: [
        { field: "name", message: "Too short" },
        { field: "name", message: "Has digits" },
      ],
    });
    expect(error.fieldErrors).toEqual({ name: "Too short" });
  });

  it("reads a map of field → message or messages", () => {
    expect(
      map({ errors: { email_address: ["Taken", "Invalid"], name: "Required" } }).fieldErrors,
    ).toEqual({ email: "Taken", name: "Required" });
  });

  it("ignores malformed entries", () => {
    expect(
      map({ errors: [null, 3, { detail: "no field" }, { field: "x", detail: 4 }] }).fieldErrors,
    ).toBeUndefined();
  });

  it("works with an empty or non-JSON body: the status decides", () => {
    expect(map(undefined, 404)).toMatchObject({ code: "NOT_FOUND", status: 404 });
    expect(map("plain text", 500).code).toBe("UPSTREAM");
  });

  it("keeps title and detail for the logs only", () => {
    expect(map({ title: "Bad input", detail: "Email taken" }).message).toBe(
      "Backend answered 422: Bad input — Email taken",
    );
  });

  it("reads Retry-After", () => {
    expect(map({}, 429, { "Retry-After": "30" }).retryAfterMs).toBe(30_000);
  });
});

describe("parseRetryAfter", () => {
  it("reads seconds", () => {
    expect(parseRetryAfter("5", NOW)).toBe(5000);
  });

  it("reads an HTTP date", () => {
    expect(parseRetryAfter("Wed, 16 Dec 2026 10:00:10 GMT", NOW)).toBe(10_000);
  });

  it("treats a date in the past as now", () => {
    expect(parseRetryAfter("Wed, 16 Dec 2026 09:00:00 GMT", NOW)).toBe(0);
  });

  it.each([null, "", "soon"])("ignores %o", (value) => {
    expect(parseRetryAfter(value, NOW)).toBeUndefined();
  });
});

describe("backoffDelay (full jitter)", () => {
  const backoff = { baseMs: 250, capMs: 2000 };

  it("grows exponentially up to the cap", () => {
    expect([1, 2, 3, 4, 5].map((attempt) => backoffDelay(attempt, backoff, () => 1))).toEqual([
      250, 500, 1000, 2000, 2000,
    ]);
  });

  it("can be anything from 0 to the ceiling", () => {
    expect(backoffDelay(3, backoff, () => 0)).toBe(0);
    expect(backoffDelay(3, backoff, () => 0.25)).toBe(250);
  });
});
