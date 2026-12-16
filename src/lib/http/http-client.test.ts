import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { AppError } from "@/lib/errors/app-error";
import { createHttpClient, type HttpClientOptions } from "@/lib/http/http-client";
import { createMockFetch, mock, type MockRoutes } from "@/lib/http/mock-fetch";
import { problemDetailsMapper } from "@/lib/http/problem-details";

const BASE = "https://api.example.com/v1";
const User = z.object({ id: z.number(), name: z.string() });

/** A client over the mock backend, with instant waits that are recorded. */
function setup(routes: MockRoutes, options: Partial<HttpClientOptions> = {}) {
  const fetch = createMockFetch(routes, "/v1");
  const waits: number[] = [];
  const client = createHttpClient({
    baseUrl: BASE,
    fetch,
    random: () => 0.5,
    sleep: (ms) => {
      waits.push(ms);
      return Promise.resolve();
    },
    ...options,
  });
  return { client, fetch, waits };
}

/** Runs a call that must fail and returns its AppError. */
async function failure(call: Promise<unknown>): Promise<AppError> {
  const error: unknown = await call.then(
    () => undefined,
    (thrown: unknown) => thrown,
  );
  if (!(error instanceof AppError)) throw new Error(`Expected an AppError, got ${String(error)}`);
  return error;
}

describe("successful calls", () => {
  it("returns the response, checked against the schema", async () => {
    const { client } = setup({ "GET /users/1": mock.json({ id: 1, name: "Ada" }) });
    await expect(client.get("/users/1", { schema: User })).resolves.toEqual({ id: 1, name: "Ada" });
  });

  it("keeps the base URL's own path and adds the query, skipping undefined values", async () => {
    const { client, fetch } = setup({ "GET /users": mock.json([]) });
    await client.get("users", {
      schema: z.array(User),
      query: { page: 2, active: true, q: undefined },
    });
    expect(fetch.calls[0]?.url).toBe(`${BASE}/users?page=2&active=true`);
  });

  it("sends JSON with a request ID and the idempotency key", async () => {
    const { client, fetch } = setup({ "POST /users": mock.json({ id: 2, name: "Bo" }) });
    await client.post("/users", { schema: User, body: { name: "Bo" }, idempotencyKey: "k-1" });
    const sent = fetch.calls[0];
    expect(sent?.headers.get("Content-Type")).toBe("application/json");
    expect(sent?.headers.get("Idempotency-Key")).toBe("k-1");
    expect(sent?.headers.get("X-Request-Id")).toMatch(/^[\da-f-]{36}$/);
    await expect(sent?.json()).resolves.toEqual({ name: "Bo" });
  });

  it("adds headers from the client (e.g. the session token)", async () => {
    const { client, fetch } = setup(
      { "GET /me": mock.json({ id: 1, name: "Ada" }) },
      { headers: () => ({ Authorization: "Bearer t" }) },
    );
    await client.get("/me", { schema: User });
    expect(fetch.calls[0]?.headers.get("Authorization")).toBe("Bearer t");
  });

  it("accepts an empty 204", async () => {
    const { client } = setup({ "DELETE /users/1": mock.noContent() });
    await expect(client.delete("/users/1", { schema: z.undefined() })).resolves.toBeUndefined();
  });
});

describe("refuses to be pointed elsewhere", () => {
  it.each(["https://evil.example/x", "//evil.example/x", "ftp://evil.example/x"])(
    "rejects the absolute URL %s",
    async (path) => {
      const { client, fetch } = setup({});
      const error = await failure(client.get(path, { schema: z.unknown() }));
      expect(error.message).toMatch(/absolute URL/);
      expect(fetch.calls).toHaveLength(0);
    },
  );
});

describe("backend errors become AppErrors", () => {
  it.each([
    [400, "VALIDATION"],
    [401, "UNAUTHENTICATED"],
    [403, "FORBIDDEN"],
    [404, "NOT_FOUND"],
    [409, "CONFLICT"],
    [500, "UPSTREAM"],
  ] as const)("%i → %s", async (status, code) => {
    const { client } = setup({ "POST /x": mock.problem(status, { title: "Nope" }) });
    const error = await failure(client.post("/x", { schema: z.unknown() }));
    expect(error).toMatchObject({ code, status });
    expect(error.requestId).toBeDefined();
  });

  it("reads field errors and renames them to the form's field names", async () => {
    const routes = {
      "POST /signup": mock.problem(422, {
        errors: [{ pointer: "#/email_address", detail: "Already registered" }],
      }),
    };
    const { client } = setup(routes, {
      mapError: problemDetailsMapper({ email_address: "email" }),
    });
    const error = await failure(client.post("/signup", { schema: z.unknown() }));
    expect(error).toMatchObject({
      code: "VALIDATION",
      fieldErrors: { email: "Already registered" },
    });
  });

  it("calls a 200 that isn't JSON an invalid response", async () => {
    const { client } = setup({ "GET /x": mock.invalidJson() });
    expect((await failure(client.get("/x", { schema: z.unknown() }))).code).toBe(
      "INVALID_RESPONSE",
    );
  });

  it("calls a response of the wrong shape an invalid response, and doesn't retry it", async () => {
    const { client, fetch } = setup({ "GET /users/1": mock.json({ id: "1" }) });
    expect((await failure(client.get("/users/1", { schema: User }))).code).toBe("INVALID_RESPONSE");
    expect(fetch.calls).toHaveLength(1);
  });
});

describe("retries", () => {
  it("retries a read after a temporary failure, with jittered backoff", async () => {
    const { client, fetch, waits } = setup({
      "GET /x": [mock.problem(503), mock.networkError(), mock.json({ id: 1, name: "Ada" })],
    });
    await expect(client.get("/x", { schema: User })).resolves.toEqual({ id: 1, name: "Ada" });
    expect(fetch.calls).toHaveLength(3);
    // Full jitter with random()=0.5: half of 250 ms, then half of 500 ms.
    expect(waits).toEqual([125, 250]);
  });

  it("keeps the same request ID across attempts", async () => {
    const { client, fetch } = setup({ "GET /x": [mock.problem(503), mock.json({})] });
    await client.get("/x", { schema: z.object({}) });
    const ids = fetch.calls.map((call) => call.headers.get("X-Request-Id"));
    expect(new Set(ids).size).toBe(1);
  });

  it("gives up after maxAttempts with the last error", async () => {
    const { client, fetch } = setup({ "GET /x": mock.networkError() });
    expect((await failure(client.get("/x", { schema: z.unknown() }))).code).toBe("NETWORK");
    expect(fetch.calls).toHaveLength(3);
  });

  it("never retries a write without an idempotency key", async () => {
    const { client, fetch } = setup({ "POST /x": mock.problem(503) });
    expect((await failure(client.post("/x", { schema: z.unknown() }))).code).toBe("UNAVAILABLE");
    expect(fetch.calls).toHaveLength(1);
  });

  it("retries a write that has an idempotency key", async () => {
    const { client, fetch } = setup({ "POST /x": [mock.problem(503), mock.json({})] });
    await client.post("/x", { schema: z.object({}), idempotencyKey: "k" });
    expect(fetch.calls).toHaveLength(2);
  });

  it("does not retry errors that will repeat (500, 400, 404)", async () => {
    for (const status of [500, 400, 404]) {
      const { client, fetch } = setup({ "GET /x": mock.problem(status) });
      await failure(client.get("/x", { schema: z.unknown() }));
      expect(fetch.calls).toHaveLength(1);
    }
  });

  it("waits as long as Retry-After asks", async () => {
    const { client, waits } = setup({
      "GET /x": [mock.problem(429, {}, { "Retry-After": "2" }), mock.json({})],
    });
    await client.get("/x", { schema: z.object({}) });
    expect(waits).toEqual([2000]);
  });

  it("fails at once when Retry-After is longer than the deadline allows", async () => {
    const { client, fetch } = setup(
      { "GET /x": mock.problem(429, {}, { "Retry-After": "60" }) },
      { deadlineMs: 5000 },
    );
    const error = await failure(client.get("/x", { schema: z.unknown() }));
    expect(error).toMatchObject({ code: "RATE_LIMITED", retryAfterMs: 60_000 });
    expect(fetch.calls).toHaveLength(1);
  });
});

describe("time limits and cancelling", () => {
  it("times out a slow attempt and retries it", async () => {
    const { client, fetch } = setup(
      { "GET /x": [mock.hang(), mock.json({})] },
      { attemptTimeoutMs: 20 },
    );
    await expect(client.get("/x", { schema: z.object({}) })).resolves.toEqual({});
    expect(fetch.calls).toHaveLength(2);
  });

  it("stops at the overall deadline", async () => {
    const { client } = setup({ "GET /x": mock.hang() }, { attemptTimeoutMs: 1000, deadlineMs: 30 });
    expect((await failure(client.get("/x", { schema: z.unknown() }))).code).toBe("TIMEOUT");
  });

  it("reports a caller's cancel as ABORTED and doesn't retry", async () => {
    const { client, fetch } = setup({ "GET /x": mock.hang() });
    const controller = new AbortController();
    const call = client.get("/x", { schema: z.unknown(), signal: controller.signal });
    controller.abort();
    expect((await failure(call)).code).toBe("ABORTED");
    expect(fetch.calls).toHaveLength(1);
  });

  it("uses the real wait by default, and cancelling stops it", async () => {
    vi.useFakeTimers();
    try {
      const fetch = createMockFetch({ "GET /x": mock.problem(503) }, "/v1");
      const client = createHttpClient({ baseUrl: BASE, fetch, random: () => 1 });
      const controller = new AbortController();
      const call = client.get("/x", { schema: z.unknown(), signal: controller.signal });
      await vi.advanceTimersByTimeAsync(10);
      controller.abort();
      expect((await failure(call)).code).toBe("ABORTED");
    } finally {
      vi.useRealTimers();
    }
  });
});
