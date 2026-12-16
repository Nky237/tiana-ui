# ADR 0015: SEO and metadata

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

A public site has to be found and shared. Every page needs a title, a description and a canonical URL. Every page also needs a good card when someone shares its link. Preview deploys must never appear in search results. Next.js has all of this built in, but it's easy to use unevenly, page by page.

## Decision

- **Two helpers in `src/lib/seo.ts`; no page writes metadata by hand.**
  - `siteMetadata()` in the root layout sets the defaults: `metadataBase`, the `Page · Site` title template, the description, and the site name.
  - `pageMetadata()` gives each page its title, description, canonical URL and link-preview tags.
  - Next.js replaces nested objects like `openGraph` instead of merging them. So a page that sets its own preview title would lose the site name and the image. `pageMetadata()` therefore always sends the full set. A test checks it.
- **Copy stays in content:** each page's description lives in its `src/content/` file. The site description and locale live in `src/config/site.ts`. The placeholder guard (ADR 0014) covers both.
- **`/sitemap.xml`** lists every page linked from the footer. The footer is the site's page list, so a new page can't be left out of one and not the other. No `lastmod`, `changefreq` or `priority`: Google ignores the last two, and a guessed `lastmod` is worse than none.
- **Only production is indexed.**
  - In production, `/robots.txt` allows everything except `/api/` and points to the sitemap.
  - Everywhere else, `/robots.txt` blocks all crawlers and every page carries `noindex`.
  - The style guide is always `noindex`.
- **Link-preview card** (`opengraph-image.tsx`) and **home-screen icon** (`apple-icon.tsx`) are made at build time with `next/og` from the site name, tagline and logo. Nobody has to design an image to launch. The favicon is `icon.svg`.
- **Structured data:** the home page describes the organisation and the website as JSON-LD.
  - It's rendered as plain script text, not with `dangerouslySetInnerHTML` (our hard rule). React writes `<script>` text unchanged, and `<` is escaped so no value can close the tag early.
  - It's data, not code, so the CSP doesn't block it and it needs no nonce.

## Alternatives considered

- **`next-seo` or another package:** wraps the same built-in API. It's one more dependency for nothing.
- **A sitemap from the file system or a separate list:** a separate list drifts from the navigation, and the file system includes pages we don't want listed (the style guide).
- **Static image files for the card and icons:** every site would need a designer before launch. Generated images work on day one and can still be replaced with a file.
- **`dangerouslySetInnerHTML` for JSON-LD**, as the Next.js docs show: not needed, as described above.

## Consequences

- No new packages.
- The logo appears in three places: `icon.svg`, `src/components/brand-mark.tsx` (generated images), and the header `Wordmark`. A new site replaces all three. The brand-mark colours are copied from the theme because generated images can't read CSS variables.
- The preview card uses the built-in font. A site that wants its own font loads it in `opengraph-image.tsx`.
- A page outside the footer (for example a campaign landing page) must be added to the footer or to `sitemapEntries()` to appear in the sitemap.
