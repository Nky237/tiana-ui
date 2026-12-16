import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { callRoute } from "@/lib/call-route";
import { AppError } from "@/lib/errors/app-error";

const Item = z.object({ id: z.number() });

function stubFetch(result: Response | Error) {
  const fetch = vi.fn(() =>
    result instanceof Error ? Promise.reject(result) : Promise.resolve(result),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

function stubOnline(onLine: boolean) {
  vi.stubGlobal("navigator", { onLine });
}

async function failure(call: Promise<unknown>): Promise<AppError> {
  const error: unknown = await call.then(
    () => undefined,
    (thrown: unknown) => thrown,
  );
  if (!(error instanceof AppError)) throw new Error("Expected an AppError");
  return error;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("callRoute", () => {
  it("returns the checked response", async () => {
    stubFetch(Response.json({ id: 1 }));
    await expect(callRoute("/api/items/1", { schema: Item })).resolves.toEqual({ id: 1 });
  });

  it("sends JSON", async () => {
    const fetch = stubFetch(Response.json({ id: 2 }));
    await callRoute("/api/items", { schema: Item, method: "POST", json: { name: "x" } });
    expect(fetch).toHaveBeenCalledWith(
      "/api/items",
      expect.objectContaining({ method: "POST", body: '{"name":"x"}' }),
    );
  });

  it("turns our server's error shape back into an AppError", async () => {
    stubFetch(
      Response.json(
        { code: "VALIDATION", fieldErrors: { name: "Required" }, requestId: "r1" },
        { status: 422 },
      ),
    );
    const error = await failure(callRoute("/api/items", { schema: Item }));
    expect(error).toMatchObject({
      code: "VALIDATION",
      status: 422,
      fieldErrors: { name: "Required" },
      requestId: "r1",
    });
  });

  it("calls an unexpected error body UNKNOWN", async () => {
    stubFetch(new Response("<html>", { status: 500 }));
    expect((await failure(callRoute("/api/items", { schema: Item }))).code).toBe("UNKNOWN");
  });

  it("reports OFFLINE without trying when the browser is offline", async () => {
    stubOnline(false);
    const fetch = stubFetch(Response.json({ id: 1 }));
    expect((await failure(callRoute("/api/items", { schema: Item }))).code).toBe("OFFLINE");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("reports NETWORK when the request gets no answer while online", async () => {
    stubOnline(true);
    stubFetch(new TypeError("Failed to fetch"));
    expect((await failure(callRoute("/api/items", { schema: Item }))).code).toBe("NETWORK");
  });

  it("reports INVALID_RESPONSE when the shape is wrong", async () => {
    stubFetch(Response.json({ id: "1" }));
    expect((await failure(callRoute("/api/items", { schema: Item }))).code).toBe(
      "INVALID_RESPONSE",
    );
  });
});
