/**
 * The visitor's light/dark choice, kept in a cookie so the server can render it straight
 * away: no flash, and no inline script for the CSP to allow. No cookie means "follow the
 * device". See docs/adr/0013.
 */

export const THEME_COOKIE = "theme";
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Anything other than a known theme (a tampered or old cookie) means "follow the device". */
export function parseTheme(value: string | undefined): Theme | undefined {
  return (THEMES as readonly (string | undefined)[]).includes(value) ? (value as Theme) : undefined;
}

/** One year; readable by the server, sent only to this site. */
export function themeCookie(theme: Theme): string {
  return `${THEME_COOKIE}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
}
