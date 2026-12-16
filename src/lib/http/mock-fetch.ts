/**
 * A fake backend for tests and local development: pass `createMockFetch(...)` as the HTTP
 * client's `fetch`. Every failure the client handles can be simulated, so error screens can be
 * built and tested without a real backend misbehaving on cue.
 */

export type MockHandler = (request: Request) => Response | Promise<Response>;

/** Routes are keyed "METHOD /path" (path without the base URL's own path or the query). */
export type MockRoutes = Readonly<Record<string, MockHandler | readonly MockHandler[]>>;

export type MockFetch = typeof fetch & {
  /** Every request received, in order, for assertions. */
  readonly calls: readonly Request[];
};

/**
 * `basePath` is the path part of the client's baseUrl (e.g. "/v1"), stripped before matching.
 * A route given an array answers with each handler in turn, then keeps repeating the last:
 * handy for "fails twice, then succeeds".
 */
export function createMockFetch(routes: MockRoutes, basePath = ""): MockFetch {
  const calls: Request[] = [];
  const counts = new Map<string, number>();

  const mockFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    calls.push(request);
    const path = new URL(request.url).pathname.slice(basePath.length) || "/";
    const key = `${request.method} ${path}`;
    const route = routes[key];
    if (route === undefined) return mock.problem(404, { title: `No mock for ${key}` })(request);

    const handlers: readonly MockHandler[] = typeof route === "function" ? [route] : route;
    const count = counts.get(key) ?? 0;
    counts.set(key, count + 1);
    const handler = handlers[Math.min(count, handlers.length - 1)];
    if (handler === undefined) throw new Error(`Empty handler list for ${key}`);
    return handler(request);
  };

  return Object.assign(mockFetch, { calls });
}

/** Ready-made answers and failures. */
export const mock = {
  json:
    (body: unknown, init: ResponseInit = {}): MockHandler =>
    () =>
      Response.json(body, init),

  noContent: (): MockHandler => () => new Response(null, { status: 204 }),

  /** An RFC 9457 problem-details error. */
  problem:
    (
      status: number,
      problem: Record<string, unknown> = {},
      headers: HeadersInit = {},
    ): MockHandler =>
    () =>
      new Response(JSON.stringify({ status, ...problem }), {
        status,
        headers: {
          "Content-Type": "application/problem+json",
          ...Object.fromEntries(new Headers(headers)),
        },
      }),

  /** A 200 whose body is not JSON. */
  invalidJson: (): MockHandler => () => new Response("<html>oops</html>", { status: 200 }),

  /** DNS failure, refused connection or reset: fetch rejects with a TypeError. */
  networkError: (): MockHandler => () => Promise.reject(new TypeError("fetch failed")),

  /** Never answers: only the client's timeout or the caller's abort ends it. */
  hang: (): MockHandler => (request) =>
    new Promise<Response>((_, reject) => {
      request.signal.addEventListener(
        "abort",
        () => {
          reject(request.signal.reason as Error);
        },
        { once: true },
      );
    }),
};
