# Tiana

A production-grade starter for **public-facing** websites and apps: secure, accessible and fast by default. Every file, setting and dependency has a written reason. This README gives the short version; [`docs/adr/`](docs/adr/) has the full reasoning.

> **Status:** Phase 11 of 12 (browser tests, accessibility and Lighthouse budgets in CI). The documentation pass comes next. See [Roadmap](#roadmap).

## Quick start

Requirements: **Node.js 26** and **pnpm 12**.

```bash
nvm install            # reads .nvmrc (Node 26)
npm install -g pnpm@12 # Node 26 no longer ships Corepack
pnpm install
cp .env.example .env.local  # settings; the build stops if any is missing
                            # API_MOCK=true runs every flow with no backend
pnpm dev               # http://localhost:3001
pnpm exec playwright install chromium  # once, for the browser tests
```

## Scripts

| Script                              | What it does                                         |
| ----------------------------------- | ---------------------------------------------------- |
| `pnpm dev`                          | Development server (Turbopack)                       |
| `pnpm build` / `pnpm start`         | Production build / serve it                          |
| `pnpm lint` / `pnpm lint:fix`       | ESLint; any warning fails                            |
| `pnpm format` / `pnpm format:check` | Prettier                                             |
| `pnpm typecheck`                    | Generate route types, then `tsc`                     |
| `pnpm test` / `pnpm test:watch`     | Vitest                                               |
| `pnpm spell`                        | Spell-check the site copy (cspell)                   |
| `pnpm test:e2e`                     | Build, then run the browser tests (Playwright + axe) |
| `pnpm lighthouse`                   | Lighthouse budgets on that build (run after e2e)     |
| `pnpm check`                        | Everything CI runs, in order. Run before every push. |

Every script also has a short form in the [Makefile](Makefile): `make dev`, `make check`, `make e2e`, and so on. Run `make` to list them all, or `make setup` on a first run.

## Why we chose this

One row per decision. Follow the ADR link for context, alternatives and trade-offs.

| Area                     | Choice                                                                                                                                                                                                                                 | Alternatives considered                                      | Why                                                                                                                                                                                                                                   | Details                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Decision records         | ADR per decision + this table                                                                                                                                                                                                          | README only, wiki                                            | Reasons change in the same PR as the code, so they don't drift                                                                                                                                                                        | [0001](docs/adr/0001-record-architecture-decisions.md)                                 |
| Framework                | **Next.js 16** (App Router, Server Components)                                                                                                                                                                                         | Vite + React SPA, React Router 7, TanStack Start, Astro      | Public sites need SEO, link previews, fast first load on phones, forms that work without JavaScript, and secrets kept on the server. A browser-only React app can't give those. _Internal admin tools can reasonably use a Vite SPA._ | [0002](docs/adr/0002-nextjs-for-public-facing-sites.md)                                |
| Package manager          | **pnpm 12**                                                                                                                                                                                                                            | npm 11, Bun, Yarn                                            | Strict `node_modules` by default (no phantom dependencies), install scripts blocked unless allowed, 7-day delay on new releases, mature workspaces for future shared packages                                                         | [0003](docs/adr/0003-package-manager-pnpm.md)                                          |
| Dependency updates       | **Dependabot**, weekly, grouped, 7-day cooldown                                                                                                                                                                                        | Renovate                                                     | Built into GitHub: no third-party app gets access to a private repo                                                                                                                                                                   | [0003](docs/adr/0003-package-manager-pnpm.md)                                          |
| Versions                 | **Exact pins**, at least 7 days old                                                                                                                                                                                                    | Caret ranges                                                 | Reproducible installs; every upgrade is reviewed; brand-new (possibly malicious) releases are skipped                                                                                                                                 | [0003](docs/adr/0003-package-manager-pnpm.md)                                          |
| Runtime                  | **Node.js 26 LTS**                                                                                                                                                                                                                     | Node 24 LTS                                                  | Current LTS and Vercel's default runtime                                                                                                                                                                                              | [0004](docs/adr/0004-runtime-language-and-versions.md)                                 |
| Language                 | **TypeScript 6** with extra strict flags                                                                                                                                                                                               | TypeScript 7 (Go port)                                       | typescript-eslint, our main type-aware safety net, doesn't support TS 7 yet                                                                                                                                                           | [0004](docs/adr/0004-runtime-language-and-versions.md)                                 |
| UI library               | **React 19.3** + React Compiler                                                                                                                                                                                                        | React 19.2, manual memoisation                               | Ships with Next 16.4; the compiler memoises automatically                                                                                                                                                                             | [0004](docs/adr/0004-runtime-language-and-versions.md)                                 |
| Data access              | **Backend-for-Frontend:** the browser only talks to our server                                                                                                                                                                         | Browser calls the backend directly; `rewrites()` passthrough | Tokens and backend URLs never reach the browser; every input validated server-side; one place for timeouts, retries and error mapping                                                                                                 | [0005](docs/adr/0005-backend-for-frontend.md)                                          |
| Linting                  | **ESLint 10** + Next, typescript-eslint strict, jsx-a11y strict, built-in security rules, layer rules                                                                                                                                  | Biome, oxlint, eslint-plugin-security                        | Only ESLint covers type-aware, accessibility and React Compiler rules together; security uses built-in rules (the plugin targets Node backends); a test proves each guard fires                                                       | [0006](docs/adr/0006-linting-and-formatting.md)                                        |
| Formatting               | **Prettier**                                                                                                                                                                                                                           | Biome, ESLint stylistic rules                                | Formatting is not worth debating; ESLint focuses on correctness                                                                                                                                                                       | [0006](docs/adr/0006-linting-and-formatting.md)                                        |
| Git hooks                | **Husky + lint-staged + commitlint**                                                                                                                                                                                                   | lefthook, commitizen                                         | Fast checks before each commit; Conventional Commits without interactive prompts; CI re-checks everything                                                                                                                             | [0006](docs/adr/0006-linting-and-formatting.md)                                        |
| Content Security Policy  | **Nonce per request** (`src/proxy.ts`), `strict-dynamic`, no `unsafe-inline` scripts; every page rendered per request                                                                                                                  | Static pages with SRI hashes; `unsafe-inline`                | A spike showed SRI can't cover Next's inline page-data scripts, so strict + static isn't possible; security wins                                                                                                                      | [0007](docs/adr/0007-content-security-policy-strategy.md)                              |
| Security headers         | HSTS, nosniff, Referrer-Policy, frame and cross-origin isolation, Permissions-Policy; safe redirects; rate limiting (Vercel Firewall + in-code limiter)                                                                                | Upstash Redis now; headers in the proxy                      | Covers every response, blocks open redirects, and stops abuse at the edge first                                                                                                                                                       | [0012](docs/adr/0012-security-headers-redirects-rate-limiting.md)                      |
| Design system            | **Tailwind v4 tokens** (one file), shadcn-style components on **Radix**; light/dark with `light-dark()` and a server-read cookie                                                                                                       | next-themes, Base UI, MUI/Chakra                             | One place to restyle a site; accessible behaviour built in; no theme flash and no inline script for the CSP                                                                                                                           | [0013](docs/adr/0013-design-system-and-layout.md)                                      |
| Secret leaks             | `server-only`, minimal props, bundle scan                                                                                                                                                                                              | React taint APIs                                             | Taint needs React's experimental channel                                                                                                                                                                                              | [0008](docs/adr/0008-no-react-taint.md)                                                |
| Tests                    | **Vitest** for units; **Playwright** + **axe** in a real browser on a production build; **Lighthouse CI** budgets                                                                                                                      | Jest, Cypress, Vitest Browser Mode, pa11y                    | Fast unit tests; browser tests fail on any console error or CSP issue; accessibility (WCAG 2.2 AA) and speed can't quietly get worse                                                                                                  | [0009](docs/adr/0009-testing-with-vitest.md), [0016](docs/adr/0016-browser-testing.md) |
| Configuration            | **One Zod schema**, checked at build time; typed `env`; `APP_ENV` from `VERCEL_ENV`                                                                                                                                                    | `@t3-oss/env-nextjs`, checking at first use                  | A missing setting stops the build instead of failing in production; errors never print values; a test keeps `.env.example` in step                                                                                                    | [0010](docs/adr/0010-validated-configuration.md)                                       |
| HTTP and errors          | **One server-only client** (timeouts, deadline, safe retries, Zod-checked responses) and **one `AppError`** with fixed codes; the browser gets only `{ code, fieldErrors }`                                                            | ky, ofetch, axios; a browser HTTP client                     | Every failure is handled the same way everywhere; writes never retry without an idempotency key; nothing internal reaches the browser                                                                                                 | [0011](docs/adr/0011-http-client-and-error-model.md)                                   |
| Pages and copy           | Copy in **typed files** (`src/content/`); placeholders in `[BRACKETS]` **fail a production build**; **cspell** on the copy                                                                                                             | CMS, MDX                                                     | Words change without touching layout; a site can't launch with sample facts or typos                                                                                                                                                  | [0014](docs/adr/0014-pages-forms-and-data-fetching.md)                                 |
| Forms                    | **React Hook Form** + the shared Zod schema; Server Actions with rate limit, idempotency key and spam trap                                                                                                                             | Conform, TanStack Form, plain `useActionState`               | Same rules in browser and server; server errors land on the right field; nothing is lost on failure                                                                                                                                   | [0014](docs/adr/0014-pages-forms-and-data-fetching.md)                                 |
| Live data in the browser | **TanStack Query** via our own `/api` routes, `queryOptions` factories, retries only for temporary failures                                                                                                                            | SWR, `useEffect` + `fetch`                                   | Caching, refetching and retries done right; still no browser-to-backend calls                                                                                                                                                         | [0014](docs/adr/0014-pages-forms-and-data-fetching.md)                                 |
| Local development        | **`API_MOCK=true`**: mock routes behind the real HTTP client; refused in production                                                                                                                                                    | MSW, a fake server                                           | Every flow (including failures) works with no backend, through the real retry and error code                                                                                                                                          | [0014](docs/adr/0014-pages-forms-and-data-fetching.md)                                 |
| SEO                      | Next.js built-in metadata through **two helpers** (`siteMetadata`, `pageMetadata`); sitemap from the footer; robots and `noindex` outside production; generated link-preview card and icons; JSON-LD without `dangerouslySetInnerHTML` | `next-seo`, static image files                               | Every page gets complete, consistent tags; previews never get indexed; no new packages                                                                                                                                                | [0015](docs/adr/0015-seo-and-metadata.md)                                              |

## Project map

```text
src/app/              Routes (App Router): pages, API routes, error and 404 pages
src/content/          Page copy, one typed file per page (placeholders in [BRACKETS])
src/components/       Shared UI: ui/ (buttons, cards), form/, sections/ (page blocks)
src/layout/           Site header and footer
src/features/         Feature logic: contact (form + Server Action), status (query + badge)
src/services/         Server-only calls to the backend, and the mock backend
src/validations/      Zod schemas shared by browser and server
src/config/           Settings, checked at build time; site name and navigation
src/lib/              Low-level helpers: HTTP client, errors, security, theme
tests/e2e/            Browser tests (Playwright + axe)
tests/tooling/        Tests that prove our tooling rules fire
docs/adr/             Architecture Decision Records
docs/research/        Reference repos: what we adopted, saved for the admin boilerplate, and avoided
.github/              CI and Dependabot
AGENTS.md, CLAUDE.md  Rules for AI coding agents
```

## Deployment

Built for **Vercel** (Node.js 26 runtime). Vercel reads the pnpm version from `packageManager` and the Node version from `engines`.

## Roadmap

0. ~~Verify and plan~~
1. ~~Scaffold and tooling~~
2. ~~Config: env schemas, typed config, startup validation~~
3. ~~HTTP client and error model~~
4. ~~Security layer: headers, CSP, safe redirects, rate limiting~~
5. ~~Design system: Tailwind v4 tokens, shadcn + Radix, theme~~
6. ~~Site config, layout, navbar and footer~~
7. ~~Content layer and pages~~
8. ~~Contact feature and the TanStack Query example~~
9. ~~Legal templates and placeholder guard~~
10. ~~SEO and metadata~~
11. ~~Testing and CI completion (Playwright, axe, Lighthouse, budgets)~~
12. **Documentation pass** (next)

## Licence

Copyright © 2026 Ezike Nkemdili Jane, Senior Frontend Engineer. All rights reserved.

This code is shared so it can be read and evaluated. It may not be copied, modified or used in other projects without written permission.
