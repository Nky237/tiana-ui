import "server-only";

import { AppError, toAppError } from "@/lib/errors/app-error";
import { type BackendErrorMapper, problemDetailsMapper } from "@/lib/http/problem-details";
import { type Backoff, backoffDelay, RETRYABLE_CODES, SAFE_METHODS } from "@/lib/http/retry";

import type { ZodType } from "zod";

/**
 * The one client for calling backends. Server-only (ADR 0005): the browser never calls a
 * backend, so tokens and backend URLs stay on the server. Services create and use it;
 * routes, features and components never import it (lint rule `tiana/layers`).
 * Design and defaults: docs/adr/0011.
 */

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type HttpClientOptions = {
  /** e.g. https://api.example.com/v1 — paths are appended to it, never replace it. */
  baseUrl: string;
  /** Injected so tests and the mock adapter need no network. Default: global fetch. */
  fetch?: typeof fetch;
  /** Longest wait for one attempt. Default 8 s. */
  attemptTimeoutMs?: number;
  /** Longest wait for the whole call, retries and waits included. Default 20 s. */
  deadlineMs?: number;
  /** Attempts in total for a retryable failure. Default 3. */
  maxAttempts?: number;
  /** Backoff between attempts. Default 250 ms, doubling, at most 2 s. */
  backoff?: Backoff;
  /** How this backend reports errors. Default: RFC 9457 problem details. */
  mapError?: BackendErrorMapper;
  /** Headers added to every request, e.g. the token read from the session cookie. */
  headers?: () => HeadersInit | Promise<HeadersInit>;
  /** Test hooks. */
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
  random?: () => number;
  now?: () => number;
};

export type QueryValue = string | number | boolean | undefined;

export type RequestOptions<T> = {
  /** Every response is checked against a schema: the backend is outside our control. */
  schema: ZodType<T>;
  query?: Readonly<Record<string, QueryValue>>;
  /** Sent as JSON. */
  body?: unknown;
  /**
   * Makes a write safe to retry: the backend must treat repeats with the same key as one.
   * Without it, POST, PUT, PATCH and DELETE are never retried.
   */
  idempotencyKey?: string;
  /** Lets the caller cancel, e.g. when the page request is aborted. */
  signal?: AbortSignal;
  headers?: HeadersInit;
};

type Request = <T>(path: string, options: RequestOptions<T>) => Promise<T>;

export type HttpClient = {
  get: Request;
  post: Request;
  put: Request;
  patch: Request;
  delete: Request;
};

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason as Error);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason as Error);
      },
      { once: true },
    );
  });
}

/** Joins base and path, and refuses absolute URLs so a path can never point elsewhere (SSRF). */
function buildUrl(baseUrl: string, path: string, query: RequestOptions<unknown>["query"]): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(path) || path.startsWith("//")) {
    throw new AppError("UNKNOWN", `Refused absolute URL "${path}": pass a path.`);
  }
  const url = new URL(`${baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.append(key, String(value));
  }
  return url.toString();
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") return undefined;
  return JSON.parse(text) as unknown;
}

export function createHttpClient(options: HttpClientOptions): HttpClient {
  const fetchImpl = options.fetch ?? fetch;
  const attemptTimeoutMs = options.attemptTimeoutMs ?? 8000;
  const deadlineMs = options.deadlineMs ?? 20_000;
  const maxAttempts = options.maxAttempts ?? 3;
  const backoff = options.backoff ?? { baseMs: 250, capMs: 2000 };
  const mapError = options.mapError ?? problemDetailsMapper();
  const sleep = options.sleep ?? wait;
  const random = options.random ?? Math.random;
  const now = options.now ?? Date.now;

  /** Classifies a thrown fetch failure: who stopped it, and was it the network? */
  function failure(error: unknown, caller?: AbortSignal, deadline?: AbortSignal): AppError {
    if (caller?.aborted)
      return new AppError("ABORTED", "Cancelled by the caller.", { cause: error });
    if (deadline?.aborted) {
      return new AppError("TIMEOUT", `No answer within ${String(deadlineMs)} ms.`, {
        cause: error,
      });
    }
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return new AppError("TIMEOUT", `Attempt took over ${String(attemptTimeoutMs)} ms.`, {
        cause: error,
      });
    }
    if (error instanceof AppError) return error;
    if (error instanceof TypeError) {
      return new AppError("NETWORK", "The request got no response.", { cause: error });
    }
    return toAppError(error);
  }

  async function attempt<T>(
    method: Method,
    url: string,
    headers: Headers,
    body: string | undefined,
    signal: AbortSignal,
    schema: ZodType<T>,
  ): Promise<T> {
    // redirect "error": a backend redirect is never followed silently to another host.
    const response = await fetchImpl(url, {
      method,
      headers,
      body: body ?? null,
      signal,
      redirect: "error",
    });

    let parsed: unknown;
    try {
      parsed = await readBody(response);
    } catch (error) {
      if (!response.ok) throw mapError(response, undefined, now());
      throw new AppError("INVALID_RESPONSE", "The response was not valid JSON.", {
        status: response.status,
        cause: error,
      });
    }

    if (!response.ok) throw mapError(response, parsed, now());

    const result = schema.safeParse(parsed);
    if (!result.success) {
      throw new AppError("INVALID_RESPONSE", "The response did not match the expected shape.", {
        status: response.status,
        cause: result.error,
      });
    }
    return result.data;
  }

  async function request<T>(
    method: Method,
    path: string,
    requestOptions: RequestOptions<T>,
  ): Promise<T> {
    const url = buildUrl(options.baseUrl, path, requestOptions.query);
    const requestId = crypto.randomUUID();
    const headers = new Headers(options.headers ? await options.headers() : undefined);
    for (const [key, value] of new Headers(requestOptions.headers)) headers.set(key, value);
    headers.set("Accept", "application/json, application/problem+json");
    headers.set("X-Request-Id", requestId);
    if (requestOptions.idempotencyKey) {
      headers.set("Idempotency-Key", requestOptions.idempotencyKey);
    }
    let body: string | undefined;
    if (requestOptions.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(requestOptions.body);
    }

    const canRetry = SAFE_METHODS.has(method) || requestOptions.idempotencyKey !== undefined;
    const startedAt = now();
    const deadline = AbortSignal.timeout(deadlineMs);
    const caller = requestOptions.signal;

    for (let attemptNumber = 1; ; attemptNumber++) {
      const signals = [deadline, AbortSignal.timeout(attemptTimeoutMs)];
      if (caller) signals.push(caller);

      let error: AppError;
      try {
        return await attempt(
          method,
          url,
          headers,
          body,
          AbortSignal.any(signals),
          requestOptions.schema,
        );
      } catch (thrown) {
        error = failure(thrown, caller, deadline);
      }

      const withId = new AppError(error.code, error.message, {
        ...(error.status === undefined ? {} : { status: error.status }),
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
        ...(error.retryAfterMs === undefined ? {} : { retryAfterMs: error.retryAfterMs }),
        requestId,
        cause: error.cause,
      });

      const retryable = canRetry && RETRYABLE_CODES.has(error.code) && attemptNumber < maxAttempts;
      if (!retryable || deadline.aborted || caller?.aborted) throw withId;

      const delay = error.retryAfterMs ?? backoffDelay(attemptNumber, backoff, random);
      // Don't start a wait the deadline can't cover: fail now with the real reason.
      if (now() - startedAt + delay >= deadlineMs) throw withId;
      try {
        await sleep(delay, caller ? AbortSignal.any([deadline, caller]) : deadline);
      } catch (thrown) {
        throw failure(thrown, caller, deadline);
      }
    }
  }

  return {
    get: (path, requestOptions) => request("GET", path, requestOptions),
    post: (path, requestOptions) => request("POST", path, requestOptions),
    put: (path, requestOptions) => request("PUT", path, requestOptions),
    patch: (path, requestOptions) => request("PATCH", path, requestOptions),
    delete: (path, requestOptions) => request("DELETE", path, requestOptions),
  };
}
