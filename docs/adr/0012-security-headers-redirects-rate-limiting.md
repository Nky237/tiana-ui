# ADR 0012: Security headers, safe redirects and rate limiting

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

Beyond the CSP (ADR 0007), a public site needs protective headers on every response, a safe way to send people back to where they were after signing in, and a limit on how often forms and API routes can be hit. None of the reference repos covers all three (see `docs/research/reference-repos.md`).

## Decision

**Headers** (`src/lib/security/headers.ts`, set in `next.config.ts` for pages and files alike):

| Header                       | Value                                                        | Protects against                            |
| ---------------------------- | ------------------------------------------------------------ | ------------------------------------------- |
| Strict-Transport-Security    | 2 years, subdomains; `preload` only when the owner opts in   | Downgrade to HTTP                           |
| X-Content-Type-Options       | `nosniff`                                                    | A file run as the wrong type                |
| Referrer-Policy              | `strict-origin-when-cross-origin`                            | Full URLs (with IDs) leaking to other sites |
| X-Frame-Options              | `DENY` (CSP `frame-ancestors` for modern browsers)           | Clickjacking                                |
| Cross-Origin-Opener-Policy   | `same-origin`                                                | Other windows reaching into ours            |
| Cross-Origin-Resource-Policy | `same-origin`                                                | Other sites loading our files               |
| Permissions-Policy           | camera, microphone, geolocation, payment, USB and others off | Features we don't use being abused          |

`poweredByHeader: false` hides the framework.

**Safe redirects** (`safeRedirectPath`): a "return to" value is used only if it is a path on this site (`/…`). Full URLs, `//host`, backslashes and control characters fall back to a default. This blocks open redirects (`?next=https://phishing.example`).

**Rate limiting**, two layers:

1. **Production: a Vercel Firewall rule** (no code). In the Vercel dashboard: Project → Firewall → Configure → New Rule → condition "Request Path starts with" `/api/` (and each form's action path) → action **Rate Limit**, for example 20 requests per 60 seconds per IP → Save and publish. It stops abuse before it reaches our code.
2. **In code: `createMemoryRateLimiter` + `enforceRateLimit`** in Server Actions and Route Handlers, keyed by `clientIp()`. It throws `RATE_LIMITED` with `retryAfterMs`, which the error model turns into "Too many attempts" and a `Retry-After` header. It is exact locally and approximate on Vercel (each instance counts separately), and bounded so a flood of IPs can't exhaust memory.

The `RateLimiter` type is async, so a shared store (Upstash Redis) can replace the in-memory one without changing callers.

## Alternatives considered

- **Upstash Redis now:** exact limits across instances, but a new dependency and account before any site needs it.
- **In-memory only:** too weak on serverless, where every instance has its own memory.
- **Headers in the proxy:** the proxy skips built files, which still need these headers; `next.config.ts` covers everything.

## Consequences

- Each site configures its Firewall rule at launch (Phase 12 checklist).
- `clientIp()` trusts `x-forwarded-for`, which is safe on Vercel. Hosting elsewhere needs a trusted proxy in front.
- Enabling a browser feature (e.g. geolocation for a store finder) means editing `Permissions-Policy` deliberately.
