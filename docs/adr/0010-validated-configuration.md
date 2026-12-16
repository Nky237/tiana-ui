# ADR 0010: Configuration is validated at build time, in one place

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

A missing or mistyped environment variable usually surfaces at the first request in production, often with the value printed in a log. Settings also tend to be read with `process.env.X` all over the code, untyped and unchecked.

## Decision

- **One schema** (`src/config/env-schema.ts`, Zod) lists every setting. Code imports the typed `env` from `src/config/env.ts` (server-only); reading `process.env` anywhere else is a lint error.
- **Checked when the app starts building or serving:** `next.config.ts` runs the schema, so `next dev` and `next build` stop with a clear list of what is wrong.
- **Secret-safe errors:** a failure names each broken variable and why, never its value.
- **`APP_ENV`** (`production`, `preview`, `development`) is derived from Vercel's `VERCEL_ENV`, so code can tell a preview deploy from production. Anything not deployed by Vercel is `development`.
- **`.env.example`** documents every variable. A test fails if it and the schema list different variables, or if its values don't pass the schema.
- **No browser variables yet** (`NEXT_PUBLIC_*`). They are inlined into public JavaScript, so each one is added deliberately, with its own schema, when a feature needs it.
- **Leak guard:** the same check fails if any `NEXT_PUBLIC_*` variable has a secret-looking name (`SECRET`, `TOKEN`, `PASSWORD`, `API_KEY`…; publishable and site keys allowed), names a backend address, or holds a value starting like a known token (`sk_`, `ghp_`, `AKIA`…). Unlike a lint rule or an editor hook, this runs for everyone: local builds, CI and Vercel.

## Alternatives considered

- **`@t3-oss/env-nextjs`:** does the same with a client/server split, but adds a dependency for about 30 lines of code.
- **Checking at first use (lazy):** keeps builds working without settings, but moves the failure to production.

## Consequences

Every environment (local, CI, preview, production) must provide the settings before it can build; CI passes placeholders. Adding a setting means updating the schema and `.env.example` together, which the test enforces.
