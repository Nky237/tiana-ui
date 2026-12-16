# Reference repositories: what we adopted, saved and avoided

Reviewed on 2026-11-14 and re-read on 2026-12-16 against each repo's latest commit, by reading the code (nothing was run). Each repo was judged against our principles: BFF, server-first rendering, WCAG 2.2 AA, strict security. This file is also the starting list for the **admin boilerplate**.

| Repo                                                                                                | Last commit | Stack                                                                                 | One-line verdict                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Kiranism/next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) | 2026-12-09  | Next 16.4, React 19.3, TS 7, Base UI, TanStack Table/Form/Query, nuqs, Clerk, oxlint  | Best source for admin UI patterns; now a BFF (server-only `data.ts` behind `/api` routes), but those routes don't validate input; no tests, CI, CSP or env validation                                                                                                      |
| [kemalcalak/NextJS-Template](https://github.com/kemalcalak/NextJS-Template)                         | 2026-06-19  | Next 16.2, antd 6, axios, TanStack Query, Zustand, i18next, Vitest + MSW + Playwright | Best security/CI mechanics; not a BFF (pass-through `rewrites()`, browser WebSockets to the backend); auth checks only that a cookie exists; its nonce CSP allows inline styles and makes every page dynamic; no header tests, rate limiting or return-to-page after login |
| [pldkhoi/react-ecc-starter](https://github.com/pldkhoi/react-ecc-starter)                           | 2026-05-18  | Vite SPA, React Router 7, Radix, TanStack Query, RHF, Zustand, Bun                    | Best process and docs (ADRs, recipes, grouped updates); tokens in `localStorage`, coverage inflated by exclusions; its HTTP client sends the token to absolute URLs; its secrets guard only checks AI-assistant edits                                                      |
| [fellipeutaka/next-template](https://github.com/fellipeutaka/next-template)                         | 2023-09-13  | Next 13, Tailwind 3, ESLint 8, Storybook 7                                            | Stale; ideas only (strict tsconfig, Storybook a11y). Ships with `ignoreBuildErrors: true`                                                                                                                                                                                  |

## Adopted into Tiana

| Idea                                                                                | From                     | Where it lives                                                            |
| ----------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------- |
| Extra strict `tsconfig` flags (`verbatimModuleSyntax`, `noImplicitOverride`, ...)   | fellipeutaka             | `tsconfig.json`, [ADR 0004](../adr/0004-runtime-language-and-versions.md) |
| Fail on deprecated APIs (`no-deprecated`)                                           | Kiranism                 | `eslint.config.mjs`                                                       |
| Env validated by importing it in `next.config.ts`                                   | kemalcalak, fellipeutaka | Phase 2                                                                   |
| Nonce CSP mechanics in `proxy.ts`                                                   | kemalcalak               | Phase 4 ([ADR 0007](../adr/0007-content-security-policy-strategy.md))     |
| `queryOptions()` key factories, `void queryClient.query(...).catch(noop)` prefetch  | Kiranism                 | Phase 8                                                                   |
| Query `retry` / `throwOnError` driven by error type                                 | pldkhoi                  | Phase 8, adapted to `AppError`                                            |
| Typed request function with Zod schema + typed error class                          | pldkhoi                  | Phase 3, made server-only                                                 |
| `buildMetadata()` helper and a Playwright SEO test                                  | kemalcalak               | Phase 10                                                                  |
| CI order: format → lint → typecheck → test → build → E2E, cancel superseded runs    | kemalcalak, pldkhoi      | `.github/workflows/ci.yml`                                                |
| Grouped dependency updates                                                          | pldkhoi                  | `.github/dependabot.yml`                                                  |
| Short ADRs and task recipes (`docs/recipes/`)                                       | pldkhoi                  | `docs/adr/`, recipes in Phase 12                                          |
| Short `AGENTS.md`/`CLAUDE.md` with a verify loop; deny `--no-verify` and force-push | pldkhoi                  | `AGENTS.md`, `.claude/settings.json`                                      |
| Guard against secrets in public env variables                                       | pldkhoi                  | Phase 2 (config validation)                                               |
| Spell-check page copy (cspell)                                                      | fellipeutaka             | Phase 7                                                                   |
| Skip link, `robots: noindex` on private areas                                       | Kiranism                 | Phase 6                                                                   |

## Saved for the admin boilerplate

- **Data table** (Kiranism): TanStack Table v9 + `use-data-table` hook; filters, sorting and pagination in the URL via nuqs; **one parser module shared by server and client** so the server-prefetched query key matches the client's.
- **Per-feature data layer** (Kiranism): `types.ts` → `data.ts` (server-only, calls the backend) → `service.ts` (browser, calls our `/api`) → `queries.ts`. Add input validation in the route handlers, which they lack.
- **Forms** (Kiranism): TanStack Form `createFormHook` with a registry of typed field components built on shadcn `Field`. Decide between this and React Hook Form in an ADR.
- **Layout** (Kiranism): sidebar open state in a cookie; parallel routes with their own `loading.tsx`/`error.tsx`; command palette (they use kbar; cmdk is the alternative).
- **Access control** (Kiranism, kemalcalak): nav items with an `access` field and a page-level `access` prop (there is no `PermissionGate`), but **enforced on the server** (session lookup in the layout/route), never by cookie presence alone.
- **Auth hygiene** (kemalcalak): single-flight token refresh inside the server-only HTTP client; `queryClient.clear()` on login so one account's data never flashes for the next; separate admin login route.
- **Optimistic updates** (pldkhoi): cancel in-flight queries → snapshot → roll back on error → invalidate on settle.
- **State priority rule** (pldkhoi, changed by us): server data → URL → TanStack Query → local state; a global store only when proven necessary. Their own rule ranks Zustand before `useState` and encourages stores to avoid prop drilling; we don't.
- **Admin stack choice:** Vite + React Router is a valid option for internal tools ([ADR 0002](../adr/0002-nextjs-for-public-facing-sites.md)), but it still needs a BFF for tokens.

## Avoided (seen in the repos)

- Backend URL in `NEXT_PUBLIC_*`, passthrough `rewrites()`, browser connecting directly to backend WebSockets.
- Tokens in `localStorage` / persisted client stores.
- Auth checks that only test whether a cookie exists.
- HTTP client that shows toasts or redirects (transport layer coupled to UI).
- Every page as a thin server wrapper around a big client component.
- Route Handler writes with no input validation.
- Showing raw `error.message` to users.
- Inline scripts without a nonce or hash; CSS-in-JS that forces `style-src 'unsafe-inline'`.
- `ignoreBuildErrors` / `ignoreDuringBuilds`.
- Accessibility and `any` rules set to "warn".
- Barrel files; client-only i18n; demo features shipped in the template.
- Coverage thresholds reached by excluding most of the code.
- Unpinned GitHub Actions; interactive commit prompts that break GUI clients and agents.
- Agent docs and READMEs that drifted from the code (three of four repos).

## Re-read on 2026-12-16: changes to act on

- **Our deny rules had the same gap as pldkhoi's:** `.claude/settings.json` patterns match only the start of a command, so `git push origin main --force` slips past. Real protection is GitHub branch protection on `main` (block force pushes); the patterns stay as a first line.
- **Secrets guard:** pldkhoi's is a Claude Code hook (AI edits only). Ours is in the config check, so it covers people and CI.
- **CSP (Phase 4):** copy kemalcalak's proxy mechanics, but without `style-src 'unsafe-inline'`, with `object-src 'none'`, `strict-dynamic` and `upgrade-insecure-requests`, dev relaxations keyed to `APP_ENV`, HSTS `preload` only in production, and tests for every header.
- **Worth copying later:** Sentry tunnel route (kemalcalak) if we add error reporting; `useDeferredValue` with `aria-busy` while tables reload (Kiranism).
