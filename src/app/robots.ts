import { env } from "@/config/env";
import { robotsRules } from "@/lib/seo";

import type { MetadataRoute } from "next";

/** /robots.txt: crawl everything but the API in production; nothing anywhere else. */
export default function robots(): MetadataRoute.Robots {
  return robotsRules(env.SITE_URL, env.APP_ENV);
}
