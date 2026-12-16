import type { Route } from "next";

/**
 * Everything that names or links the site, in one place. A new site starts by editing this
 * file. Links are typed: a link to a page that doesn't exist fails the build.
 * Placeholders in square brackets fail a production build until filled in.
 */

export const SITE = {
  name: "[SITE NAME]",
  tagline: "[SITE TAGLINE]",
  /** Default description for search results and link previews. */
  description: "[ONE-SENTENCE SITE DESCRIPTION]",
  /** Language and region of the copy, for link previews (Open Graph format). */
  locale: "en_GB",
} as const;

export type NavLink = { label: string; href: Route };

/** The header's main links. */
export const NAV_LINKS: readonly NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** The header's call to action, styled as a button. */
export const NAV_CTA: NavLink = { label: "Get in touch", href: "/contact" };

export type FooterColumn = { title: string; links: readonly NavLink[] };

/** Footer link columns. The style guide (/style-guide) is deliberately not linked. */
export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];
