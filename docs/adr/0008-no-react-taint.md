# ADR 0008: Don't enable React's taint APIs

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

React's `experimental_taintObjectReference` and `experimental_taintUniqueValue` can stop a server object or secret from being passed to a Client Component. The brief asked us to consider them.

## Decision

**Not enabled.** In Next.js 16 they need `experimental: { taint: true }`, which switches the App Router to **React's experimental release channel**. That is not acceptable for production sites. The Next.js docs also warn not to rely on taint as the only protection.

We get the same protection from stable mechanisms:

- `import "server-only"` in every server module (build fails if imported by client code).
- Passing only the minimum data to Client Components (small view objects, never whole API responses).
- No secrets in `NEXT_PUBLIC_*` variables (config validation, Phase 2).
- A build-output scan that fails CI if a server-only value appears in client JavaScript (Phase 11).

## Consequences

One fewer runtime safety net, replaced by build-time and test-time checks.

## Revisit when

The taint APIs ship in stable React and Next.js no longer needs the experimental channel.
