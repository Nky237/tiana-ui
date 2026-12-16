import { describe, expect, it } from "vitest";

import {
  actionError,
  AppError,
  deserializeAppError,
  errorResponse,
  isSerializedAppError,
  serializeAppError,
  toAppError,
} from "@/lib/errors/app-error";

describe("toAppError", () => {
  it("passes an AppError through", () => {
    const error = new AppError("CONFLICT");
    expect(toAppError(error)).toBe(error);
  });

  it("recognises cancels and timeouts", () => {
    expect(toAppError(new DOMException("x", "AbortError")).code).toBe("ABORTED");
    expect(toAppError(new DOMException("x", "TimeoutError")).code).toBe("TIMEOUT");
  });

  it("wraps anything else as UNKNOWN, keeping it as the cause", () => {
    const original = new Error("boom");
    expect(toAppError(original)).toMatchObject({ code: "UNKNOWN", cause: original });
    expect(toAppError("a string").code).toBe("UNKNOWN");
  });
});

describe("serializeAppError: what may leave the server", () => {
  const error = new AppError("VALIDATION", "Backend said: SELECT * failed at db-7", {
    status: 422,
    fieldErrors: { email: "Already registered" },
    retryAfterMs: 1500,
    requestId: "req-1",
    cause: new Error("internal"),
  });

  it("keeps the code and safe details", () => {
    expect(serializeAppError(error)).toEqual({
      code: "VALIDATION",
      fieldErrors: { email: "Already registered" },
      retryAfterSeconds: 2,
      requestId: "req-1",
    });
  });

  it("never includes the message, status, cause or stack", () => {
    const text = JSON.stringify(serializeAppError(error));
    for (const secret of ["SELECT", "db-7", "422", "internal", "stack"]) {
      expect(text).not.toContain(secret);
    }
  });

  it("hides unknown errors completely", () => {
    expect(serializeAppError(new Error("password=hunter2"))).toEqual({ code: "UNKNOWN" });
  });

  it("round-trips through the browser", () => {
    const back = deserializeAppError(serializeAppError(error), 422);
    expect(back).toMatchObject({
      code: "VALIDATION",
      status: 422,
      fieldErrors: { email: "Already registered" },
      retryAfterMs: 2000,
      requestId: "req-1",
    });
  });
});

describe("isSerializedAppError", () => {
  it.each([
    [{ code: "NOT_FOUND" }, true],
    [{ code: "MADE_UP" }, false],
    [{}, false],
    [null, false],
    ["NOT_FOUND", false],
  ])("%o → %s", (value, expected) => {
    expect(isSerializedAppError(value)).toBe(expected);
  });
});

describe("errorResponse (Route Handlers)", () => {
  it("answers with the safe shape, the matching status and no caching", async () => {
    const response = errorResponse(new AppError("RATE_LIMITED", "x", { retryAfterMs: 3000 }));
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("3");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({ code: "RATE_LIMITED", retryAfterSeconds: 3 });
  });

  it("answers 500 for an unexpected error", () => {
    expect(errorResponse(new Error("boom")).status).toBe(500);
  });
});

describe("actionError (Server Actions)", () => {
  it("returns a failed result instead of throwing", () => {
    expect(actionError(new AppError("FORBIDDEN"))).toEqual({
      ok: false,
      error: { code: "FORBIDDEN" },
    });
  });
});
