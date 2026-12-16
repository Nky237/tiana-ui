/**
 * Makes a "return to" value (e.g. `?next=/account` after sign-in) safe to redirect to.
 * Only a path on this site is allowed; anything else becomes `fallback`. This blocks open
 * redirects, where `?next=https://evil.example` bounces people to a phishing page.
 * See docs/adr/0012.
 */

const BASE = new URL("https://same-origin.invalid");

export function safeRedirectPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || value === "") return fallback;
  // Must be a path, not "//host" (protocol-relative) or "/\host" (browsers treat \ as /).
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  // No backslashes or control characters (tabs and newlines are stripped by browsers).
  if (/[\\\p{Cc}]/u.test(value)) return fallback;

  let url: URL;
  try {
    url = new URL(value, BASE);
  } catch {
    return fallback;
  }
  if (url.origin !== BASE.origin) return fallback;
  return `${url.pathname}${url.search}${url.hash}`;
}
