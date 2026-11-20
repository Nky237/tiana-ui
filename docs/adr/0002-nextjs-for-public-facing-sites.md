# ADR 0002: Next.js for public-facing sites

- **Status:** Accepted
- **Date:** 2026-11-14

## Context

Tiana is for **public-facing** websites and apps: marketing pages, product sites, contact forms. Visitors arrive from search engines and shared links, often on mid-range phones and slow networks. For these sites:

- **SEO and link previews** matter: search engines and social apps must see real content and metadata in the HTML.
- **First-load speed on mobile** matters: every kilobyte of JavaScript costs time on a cheap phone.
- **Forms must work before (or without) JavaScript.**
- **Secrets and backend URLs must never reach the browser** (see [ADR 0005](0005-backend-for-frontend.md)).

Next.js _is_ React. The real question is a server-rendering React framework versus a React app that runs only in the browser.

## Decision

Use **Next.js 16 (App Router)** with React Server Components by default.

| Need                        | React in the browser only (Vite SPA)                                       | Next.js                                               |
| --------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------- |
| SEO and link previews       | Ships an almost empty HTML page; crawlers and previews must run JavaScript | Full HTML and metadata from the server                |
| Speed on mobile             | All rendering happens on the device                                        | Server Components send no JavaScript for static parts |
| Secrets and backend URLs    | Everything in the bundle is public                                         | Server-only code never reaches the browser            |
| Forms without JavaScript    | Not possible                                                               | Server Actions with native `<form>`                   |
| Security headers, CSP nonce | Needs a separate server                                                    | Built in (`proxy.ts`, `headers()`)                    |
| Hosting on Vercel           | Static files                                                               | First-class (same company)                            |

## Alternatives considered

- **Vite + React Router (SPA):** fast to develop, but fails the SEO, first-load and secrets requirements above.
- **React Router v7 framework mode:** server rendering and good forms, but a smaller ecosystem for Server Components and caching, and shadcn/Vercel tooling targets Next.js first.
- **TanStack Start:** promising and type-safe, but younger, with fewer production references for our needs.
- **Astro:** excellent for content sites, but less suited when a site grows into app-like features (forms, client data, auth), and we want one stack for all our public products.

## Scope: internal tools are a different decision

These reasons are about **public** sites. An internal admin tool sits behind a login, isn't indexed by search engines, and is used by staff on fast connections all day. There, SEO and first-load speed matter far less, and a **Vite + React Router SPA is a legitimate choice**. The admin boilerplate makes that call in its own ADR.

One thing does **not** change for admin: security. Even an SPA must not keep tokens in `localStorage` or call the backend with a public URL, so it still needs a small server (BFF) in front of the backend. Shared pieces (design tokens, UI components, Zod schemas, error model, lint configs) would then move into pnpm workspace packages so both apps use one copy.

## Consequences

- A Node.js server (Vercel Functions) runs part of the app, which costs a little at runtime but enables the security model.
- Developers must understand the Server/Client Component boundary. `AGENTS.md` and lint rules guide this.

## Revisit when

A product is purely static content with no forms or data (Astro may be simpler), or an internal tool needs no server rendering (see the admin ADR).
