import { describe, expect, it } from "vitest";

import { FOOTER_COLUMNS, SITE } from "@/config/site";
import {
  jsonLdText,
  pageMetadata,
  robotsRules,
  siteJsonLd,
  siteMetadata,
  sitemapEntries,
} from "@/lib/seo";

const SITE_URL = "https://example.com";

describe("siteMetadata", () => {
  it("resolves relative URLs against the site URL and templates titles", () => {
    const metadata = siteMetadata(SITE_URL, "production");
    expect(String(metadata.metadataBase)).toBe(`${SITE_URL}/`);
    expect(metadata.title).toEqual({
      default: `${SITE.name}: ${SITE.tagline}`,
      template: `%s · ${SITE.name}`,
    });
    expect(metadata.robots).toBeUndefined();
  });

  it.each(["preview", "development"] as const)("keeps %s out of search results", (appEnv) => {
    expect(siteMetadata(SITE_URL, appEnv).robots).toEqual({ index: false, follow: false });
  });
});

describe("pageMetadata", () => {
  it("sets the canonical URL and a full link preview", () => {
    const metadata = pageMetadata({ title: "About", description: "Who we are.", path: "/about" });
    expect(metadata).toMatchObject({
      title: "About",
      description: "Who we are.",
      alternates: { canonical: "/about" },
      openGraph: {
        title: "About",
        siteName: SITE.name,
        locale: SITE.locale,
        url: "/about",
        images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
      },
      twitter: {
        title: "About",
        card: "summary_large_image",
        images: [{ url: "/opengraph-image" }],
      },
    });
  });

  it("gives the home page the site's own title, not the template", () => {
    const metadata = pageMetadata({ description: "Home.", path: "/" });
    expect(metadata.title).toEqual({ absolute: `${SITE.name}: ${SITE.tagline}` });
    expect(metadata.openGraph?.title).toBe(`${SITE.name}: ${SITE.tagline}`);
  });
});

describe("sitemapEntries", () => {
  it("lists every footer page once, as an absolute URL", () => {
    const urls = sitemapEntries(SITE_URL).map((entry) => entry.url);
    const footerPaths = new Set(FOOTER_COLUMNS.flatMap((c) => c.links.map((l) => l.href)));
    expect(urls).toHaveLength(footerPaths.size);
    expect(new Set(urls).size).toBe(urls.length);
    for (const path of footerPaths) expect(urls).toContain(new URL(path, SITE_URL).href);
  });

  it("never lists the style guide", () => {
    expect(sitemapEntries(SITE_URL).map((e) => e.url)).not.toContain(`${SITE_URL}/style-guide`);
  });
});

describe("robotsRules", () => {
  it("allows crawling in production, except the API, and points to the sitemap", () => {
    expect(robotsRules(SITE_URL, "production")).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
    });
  });

  it.each(["preview", "development"] as const)("blocks all crawling on %s", (appEnv) => {
    expect(robotsRules(SITE_URL, appEnv)).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });
});

describe("jsonLdText", () => {
  it("can't be used to close the script tag early", () => {
    const text = jsonLdText({ name: "</script><script>alert(1)</script>" });
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ name: "</script><script>alert(1)</script>" });
  });

  it("describes the organisation and the website", () => {
    const data = JSON.parse(jsonLdText(siteJsonLd(SITE_URL))) as {
      "@graph": { "@type": string }[];
    };
    expect(data["@graph"].map((node) => node["@type"])).toEqual(["Organization", "WebSite"]);
  });
});
