# ADR 0014: Pages, forms, data fetching and launch guards

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

A starter needs real pages to show how its parts fit together: a form that talks to a backend, a piece of live data, legal pages and error pages. It also has to stop a site from going live with sample text, and it has to run before any backend exists.

## Decision

- **Pages:** Home, About, Contact, Privacy, Terms, plus 404 and error pages, in the `(site)` route group. Neutral sample copy that a new site rewrites.
- **Copy lives in `src/content/`**, one typed file per page. Pages and section components (`src/components/sections/`) only lay it out, so changing the words never means touching the layout.
- **Placeholder guard:** facts that must be real (company name, contact email, effective date) are written as `[UPPER CASE IN BRACKETS]`. A production build (`APP_ENV=production`) fails and lists every one left in `src/content/` and `src/config/site.ts`.
- **Spell check:** `cspell` (en-GB and en) checks the copy files as part of `pnpm check`; bracketed placeholders are ignored.
- **Forms:** React Hook Form with the Zod schema from `src/validations/`. The **same schema** checks input in the browser and again in the Server Action. Typed input survives every failure, and the first invalid field gets focus. The action:
  - is rate limited per IP;
  - sends with an idempotency key, so a retry can't send a message twice (ADR 0011);
  - returns `ActionResult`, whose server field errors land on the matching fields;
  - gives a hidden spam-trap field a fake success.
- **Data fetching in the browser:** TanStack Query, only for data that changes while the page is open (the footer status badge, refreshed every 60s).
  - Queries call our own `/api` route through `callRoute()`; the browser still never talks to the backend (ADR 0005).
  - Query keys and fetchers live together in `queryOptions` factories.
  - A query retries once, and only for `NETWORK`, `TIMEOUT` or `UNAVAILABLE`.
  - Mutations never retry.
  - Everything else is fetched in Server Components.
- **Offline banner:** a polite banner while the browser reports it's offline.
- **Mock backend:** with `API_MOCK=true`, the server HTTP client answers from `src/services/mock-backend.ts`, so every flow works locally with no backend. Special emails trigger failure cases: `@taken.example` gives a field error and `@down.example` gives "unavailable". The config refuses `API_MOCK` in production.

## Alternatives considered

- **A CMS or MDX for copy:** more moving parts than a starter needs; typed files are searchable, checked by TypeScript and easy to move to a CMS later.
- **Conform, TanStack Form, or plain `useActionState`:** Conform is smaller but less known. React Hook Form is the most widely known, works with the shared Zod schema, and handles field-level server errors cleanly.
- **SWR, or `useEffect` + `fetch`:** SWR has no `queryOptions`-style key factories or mutation story; hand-written effects get race conditions and retries wrong.
- **MSW for mocking:** it intercepts in the browser or in Node through a separate setup; our mock plugs into the one HTTP client, so it uses the real retry, timeout and error mapping.

## Consequences

- Four packages: `react-hook-form`, `@hookform/resolvers`, `@tanstack/react-query`, and `cspell` (dev only). Exact versions, at least 7 days old.
- A site can't deploy to production until every placeholder is filled in. This is intended, but it surprises anyone who doesn't know about it; the build error lists each file and placeholder.
- The legal pages are templates, not legal advice. A real site needs them reviewed for its jurisdiction.
