# `src/app/`: routes

Next.js App Router: one folder per URL, plus the special files Next.js looks for (`page.tsx`, `layout.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`, `sitemap.ts`, ...).

**Belongs here:** layout and composition of a page; reading route params; calling services from Server Components.

**Does not belong here:** page copy (goes in `src/content/`), reusable UI (`src/components/`), feature logic (`src/features/`), direct HTTP calls (go through `src/services/`; lint blocks `@/lib/http` here).

**Example:** `src/app/(marketing)/about/page.tsx` imports `aboutContent` from `@/content/about` and renders sections from `@/components/sections/`.
