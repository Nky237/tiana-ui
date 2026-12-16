import type { AppEnv } from "@/config/env-schema";
import { FOOTER_COLUMNS, SITE } from "@/config/site";

import type { Metadata, MetadataRoute, Route } from "next";

/** The home page's title, and the fallback for any page without one. */
const DEFAULT_TITLE = `${SITE.name}: ${SITE.tagline}`;

/** The link-preview card made by src/app/opengraph-image.tsx. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
const OG_IMAGE = {
  url: "/opengraph-image",
  ...OG_IMAGE_SIZE,
  alt: DEFAULT_TITLE,
  type: "image/png",
};

/** Only production is indexed. Preview and local builds stay out of search results. */
function isIndexable(appEnv: AppEnv): boolean {
  return appEnv === "production";
}

/** Defaults for every page, set once in the root layout. */
export function siteMetadata(siteUrl: string, appEnv: AppEnv): Metadata {
  return {
    // Turns the relative URLs below (canonical, og:url, images) into absolute ones.
    metadataBase: new URL(siteUrl),
    title: { default: DEFAULT_TITLE, template: `%s · ${SITE.name}` },
    description: SITE.description,
    applicationName: SITE.name,
    openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale },
    twitter: { card: "summary_large_image" },
    ...(isIndexable(appEnv) ? {} : { robots: { index: false, follow: false } }),
  };
}

type PageSeo = {
  /** Shown as "Title · Site name". Omit on the home page, which uses "Site name: tagline". */
  title?: string;
  description: string;
  path: Route;
};

/**
 * Metadata for one page: title, description, canonical URL and link-preview tags.
 * Next.js replaces nested objects such as `openGraph` instead of merging them, so this repeats
 * the site-wide fields and the preview image. Otherwise a page would lose them.
 */
export function pageMetadata({ title, description, path }: PageSeo): Metadata {
  const shared = { title: title ?? DEFAULT_TITLE, description };
  return {
    title: title ?? { absolute: DEFAULT_TITLE },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...shared,
      type: "website",
      siteName: SITE.name,
      locale: SITE.locale,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: { ...shared, card: "summary_large_image", images: [OG_IMAGE] },
  };
}

/** Every page linked from the footer, once each: the footer is the site's full page list. */
export function sitemapEntries(siteUrl: string): MetadataRoute.Sitemap {
  const paths = new Set(FOOTER_COLUMNS.flatMap((column) => column.links.map((link) => link.href)));
  return [...paths].map((path) => ({ url: new URL(path, siteUrl).href }));
}

export function robotsRules(siteUrl: string, appEnv: AppEnv): MetadataRoute.Robots {
  if (!isIndexable(appEnv)) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}

/**
 * Structured data as text for a `<script type="application/ld+json">`. React writes script text
 * as it is, so "<" is escaped: a value containing "</script>" can't end the tag early.
 */
export function jsonLdText(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Who runs the site and what it's called, for search engines. Add `logo` once a site has one. */
export function siteJsonLd(siteUrl: string): Record<string, unknown> {
  const url = new URL("/", siteUrl).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${url}#organization`, name: SITE.name, url },
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: SITE.name,
        url,
        publisher: { "@id": `${url}#organization` },
      },
    ],
  };
}
