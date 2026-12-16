/**
 * Security headers sent with every response, pages and files alike (next.config.ts).
 * The CSP is separate because it changes per request (src/proxy.ts). See docs/adr/0012.
 */

export type SecurityHeader = { key: string; value: string };

export type SecurityHeaderOptions = {
  /**
   * Ask browsers to hard-code HTTPS for this domain (hstspreload.org). Hard to undo, so it is
   * off until the site owner opts in for a domain whose subdomains all serve HTTPS.
   */
  hstsPreload?: boolean;
};

export function securityHeaders({
  hstsPreload = false,
}: SecurityHeaderOptions = {}): SecurityHeader[] {
  return [
    // Always use HTTPS for two years, subdomains included.
    {
      key: "Strict-Transport-Security",
      value: `max-age=63072000; includeSubDomains${hstsPreload ? "; preload" : ""}`,
    },
    // Don't guess file types: a text upload can't be run as a script.
    { key: "X-Content-Type-Options", value: "nosniff" },
    // Other sites see only our domain, never the full URL (which may hold IDs).
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // No other site may frame ours (clickjacking). CSP frame-ancestors says the same for
    // modern browsers; this covers older ones.
    { key: "X-Frame-Options", value: "DENY" },
    // Pages we open, or that open us, can't reach into our window.
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    // Other sites can't load our files into their pages.
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    // Turn off powerful browser features the site doesn't use. Enable one per site if needed.
    {
      key: "Permissions-Policy",
      value: [
        "camera=()",
        "microphone=()",
        "geolocation=()",
        "payment=()",
        "usb=()",
        "bluetooth=()",
        "serial=()",
        "hid=()",
        "browsing-topics=()",
      ].join(", "),
    },
  ];
}
