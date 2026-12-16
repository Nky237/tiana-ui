# ADR 0005: All external calls go through our server (Backend-for-Frontend)

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

A browser is a hostile environment: anyone can read the JavaScript it receives, inspect its network calls and change any check it runs. One of the reference repos we reviewed exposes its backend through `NEXT_PUBLIC_API_URL` and calls it straight from the browser ([research](../research/reference-repos.md)). Another keeps tokens in `localStorage`. Both are common and both are avoidable.

## Decision

**The browser only ever talks to our own Next.js server.** All calls to external APIs happen on the server (Server Components, Server Actions, Route Handlers) through one server-only HTTP client (Phase 3).

| Browser calls the backend directly                                | Browser → our server → backend                                           |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Backend URL and any token are public                              | Tokens stay in `HttpOnly` cookies that page JavaScript can't read        |
| Every check in the browser can be skipped                         | Every input is validated on the server; responses are validated with Zod |
| CORS must be opened; the backend is exposed to scraping and abuse | No CORS needed; rate limiting in one place                               |
| Retries, timeouts and error handling repeated in every component  | One client handles timeouts, retries, request IDs and error mapping      |
| Changing backends means changing the UI                           | Swap or split the backend without touching the UI                        |

Enforced by:

- `import "server-only"` in every server module: importing it into client code fails the build.
- Lint layer rules: components can't import services; routes and features can't import the HTTP client directly.
- Config: no backend URL or secret is ever a `NEXT_PUBLIC_*` variable (Phase 2).
- A build-output scan (Phase 11) that fails if a server value appears in the client bundle.

## Alternatives considered

- **Direct browser calls with a public API key:** simplest, but leaks the backend and puts trust in the browser.
- **Next.js `rewrites()` as a proxy:** hides the URL, but it is only a passthrough: no validation, no error mapping, and tokens still have to be handled in the browser.

## Consequences

- One extra network hop (browser → Vercel → backend), costing some latency and function time. Small compared with what it buys.
- TanStack Query (client-side data) calls our Route Handlers or Server Actions, never the backend.

## Exceptions (decided per site, each in its own ADR)

- **Large file uploads:** our server issues a short-lived presigned URL; the browser uploads straight to storage.
- **Real-time (chat, live updates):** our server issues a short-lived token; the browser connects to the realtime service directly. Polling a Route Handler covers simple cases.

## Non-public apps (admin tools)

SEO and hiding the backend matter less behind a login, so an admin app may be a plain React SPA calling its API from the browser. One rule still holds: **tokens never live in browser JavaScript** (`localStorage`, `sessionStorage`). Either the backend sets an `HttpOnly`, `Secure`, `SameSite` session cookie with CSRF protection (when we own the backend), or a thin BFF holds the token (when the backend only accepts bearer tokens, e.g. an identity provider). This follows the IETF's "OAuth 2.0 for Browser-Based Applications". The admin boilerplate records its choice in its own ADR.

## Revisit when

Never for public sites.
