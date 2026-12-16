# ADR 0007: Content Security Policy strategy

- **Status:** Accepted (Phase 4 spike, 2026-12-16)
- **Date:** 2026-11-14, decided 2026-12-16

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

## Spike result (2026-12-16)

Built the scaffold with `experimental.sri` and the strictest static policy (`script-src 'self'`, no `unsafe-inline`), then loaded it in Chrome:

- SRI added `integrity` hashes to the **5 script files**, but the page also had **6 inline scripts** (`self.__next_f.push(...)`, the React Server Components payload). SRI does not cover them.
- Chrome blocked all 6 ("Executing inline script violates … `script-src 'self'`"). The page would render HTML but never hydrate.

**So the answer is "no": we use nonce-based CSP on every route, rendered per request.**

## What we built

- `src/proxy.ts` makes a 128-bit nonce per request and sets the policy on both the request (Next.js reads the nonce from it and tags its own scripts) and the response. It skips API routes, built files and link prefetches.
- `src/lib/security/csp.ts` builds the policy: `script-src 'self' 'nonce-…' 'strict-dynamic'`; `style-src 'self' 'nonce-…'`; `style-src-attr 'unsafe-inline'` (style attributes from UI libraries; they can't run code); `object-src 'none'`; `base-uri`/`form-action 'self'`; `frame-ancestors 'none'`; `connect-src 'self'` (ADR 0005); `upgrade-insecure-requests` over HTTPS. `next dev` alone adds `'unsafe-eval'` and inline styles.
- The root layout calls `connection()`, so no page is prerendered without a nonce.
- Verified on `next start`: every inline script carries the nonce, each request gets a new one, and Chrome reports 0 violations. Unit tests pin the policy (no `unsafe-inline` or `unsafe-eval` in production scripts).
- **In the browser** (`src/components/csp-nonce.tsx`, added in Phase 11 when the browser tests found the problems):
  - The root layout passes the nonce to client code. Radix's scroll lock reads it through `get-nonce`, and Radix Select through a `nonce` prop, so the `<style>` tags they add at run time are allowed.
  - Zod runs in jitless mode, so it never tries `new Function`.
  - The browser tests fail on any CSP issue Chrome records (ADR 0016).

## Consequences

- Every page is rendered per request: one Vercel function call per page view, and no CDN caching of HTML. Data can still be cached per service call.
- `cacheComponents` (Partial Prerendering) stays off; it can't work with nonces.
- A third-party script (analytics, chat) must be loaded with the nonce (`next/script` with `nonce`), and its domains added to `script-src`/`connect-src` in `csp.ts`, deliberately and with an ADR.

## Revisit when

Next.js documents a stable way to combine nonces or hashes with prerendering.
