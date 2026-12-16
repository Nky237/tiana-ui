import { env } from "@/config/env";
import { sitemapEntries } from "@/lib/seo";

import type { MetadataRoute } from "next";

/** /sitemap.xml: every public page, built from the footer links. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(env.SITE_URL);
}
