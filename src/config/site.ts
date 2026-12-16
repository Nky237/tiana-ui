import type { Route } from "next";

/**
 * Everything that names or links the site, in one place. A new site starts by editing this
 * file. Links are typed: a link to a page that doesn't exist fails the build.
 */

export const SITE = {
  name: "[SITE NAME]",
  tagline: "[One line about what this site does.]",
} as const;

export type NavLink = { label: string; href: Route };

/** The header's main links. Phase 7 adds the real pages (About, Contact…). */
export const NAV_LINKS: readonly NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Style guide", href: "/style-guide" },
];

export type FooterColumn = { title: string; links: readonly NavLink[] };

/** Footer link columns. Phase 9 adds Privacy and Terms. */
export const FOOTER_COLUMNS: readonly FooterColumn[] = [{ title: "Site", links: NAV_LINKS }];
