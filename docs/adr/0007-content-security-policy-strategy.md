# ADR 0007: Content Security Policy strategy

- **Status:** Proposed (decided by the Phase 4 spike)
- **Date:** 2026-11-14

## Context

A strict Content Security Policy is our main defence against injected scripts (XSS). The brief asks for a nonce-based CSP with `strict-dynamic` and no `unsafe-inline`, **and** for marketing pages to be prerendered.

The Next.js 16 docs say these conflict:

- "you **must use dynamic rendering** to add nonces… Static optimization and ISR are disabled."
- "Partial Prerendering (PPR) is incompatible with nonce-based CSP."

In Next.js 16, Cache Components _is_ the PPR model, and new 16.4 apps enable it by default.

## Decision

1. **Security wins.** If both can't be had, we keep a strict CSP and give up static rendering.
2. **`cacheComponents` stays off** until this ADR is accepted.
3. **Phase 4 spike** (time-boxed): build with Next.js's experimental SRI (`experimental.sri`) and check, in the built HTML and in a real browser, whether every script can be allowed by hash without `unsafe-inline`.
   - **If yes:** hash-based CSP on static routes (optionally nonce on dynamic ones). Pages stay static and CDN-cached.
   - **If no:** nonce-based CSP on every route with dynamic rendering. Data is still cached with `"use cache"`; HTML is rendered per request.

| Option                       | Security                                      | Performance                                                  | Risk               |
| ---------------------------- | --------------------------------------------- | ------------------------------------------------------------ | ------------------ |
| Nonce, all routes dynamic    | Strict, documented path                       | Rendered per request; one Vercel function call per page view | Low                |
| Hash/SRI, routes stay static | Strict _if_ inline RSC scripts can be covered | Best                                                         | Experimental flag  |
| Hybrid                       | Strict if SRI works                           | Good                                                         | Two CSP code paths |

## Consequences

Until Phase 4: pages are static and there is no CSP yet. This ADR is updated to **Accepted** with the spike's evidence.

## Revisit when

Next.js documents a stable way to combine nonces or hashes with prerendering.
