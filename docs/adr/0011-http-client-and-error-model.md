# ADR 0011: One server-side HTTP client and one error model

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

Following ADR 0005, every backend call happens on our server. Those calls fail in many ways (no network, slow backend, overload, bad input, a changed response shape), and each failure needs the same handling everywhere: a time limit, a safe retry or none, a clear code for the code that called, a kind message for the person, and nothing internal leaking to the browser.

## Decision

**One client, server-only** (`src/lib/http/http-client.ts`, `import "server-only"`). Services use the configured instance in `src/services/backend.ts`; lint forbids routes, features and components from importing `@/lib/http`.

| Concern     | Decision                                                                                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Time limits | 8 s per attempt and 20 s for the whole call (`AbortSignal.timeout`, combined with the caller's signal by `AbortSignal.any`)                                          |
| Retries     | Only for reads (GET, HEAD, OPTIONS) or writes with an `Idempotency-Key`; only for `NETWORK`, `TIMEOUT`, `UNAVAILABLE` (502, 503), `RATE_LIMITED`; at most 3 attempts |
| Waits       | Full-jitter exponential backoff (250 ms base, 2 s cap); `Retry-After` wins when present; no wait starts that the deadline can't cover                                |
| Responses   | Every response is checked with a Zod schema; a wrong shape is `INVALID_RESPONSE` and never retried                                                                   |
| Safety      | Paths only (absolute URLs are refused, against SSRF); redirects are an error, not followed; a request ID on every call, the same across retries                      |
| Testing     | `fetch`, `sleep` and `random` are injected; `createMockFetch` simulates every failure                                                                                |

**One error type, `AppError`**, with a fixed list of codes (`OFFLINE`, `NETWORK`, `TIMEOUT`, `ABORTED`, `VALIDATION`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `UNAVAILABLE`, `UPSTREAM`, `INVALID_RESPONSE`, `UNKNOWN`). Code branches on the code, never on message text.

**Backend errors are mapped per backend.** The default reads RFC 9457 problem details, including field errors in the two common shapes, and renames backend field names to form field names (`problemDetailsMapper({ email_address: "email" })`). A backend with another format gets its own `mapError`.

**Only a safe shape leaves the server:** `{ code, fieldErrors?, retryAfterSeconds?, requestId? }`. Messages, statuses, backend bodies, URLs and stacks stay in server logs. `errorResponse()` answers Route Handlers with it; `actionError()` returns it from Server Actions as `{ ok: false, error }`. People see text from `src/lib/constants/error-messages.ts`, looked up by code.

**The browser has no HTTP client.** `callRoute()` (about 50 lines) calls our own `/api/...` Route Handlers, rebuilds the `AppError` from the safe shape, and reports `OFFLINE` when the browser is offline. It has no backend URL, token or retry settings.

## Alternatives considered

- **ky, ofetch, axios:** ky and ofetch cover retries and timeouts but not our error model, schema checks or deadline rules, and add a dependency we'd wrap anyway. axios adds weight and its own error type.
- **Retrying every failure:** retrying a POST can charge a card twice. Writes retry only with an idempotency key the backend honours.
- **A second HTTP client in the browser:** would bring back the problems ADR 0005 removes.
- **Sending backend messages to the browser:** leaks internals and gives inconsistent wording.

## Consequences

- Every service call names a schema, which is a little more code but catches backend changes at the boundary.
- A new backend means writing a mapper only if it doesn't use RFC 9457.
- Deferred until a site needs them: a circuit breaker, request logging and tracing hooks, and response caching rules.
