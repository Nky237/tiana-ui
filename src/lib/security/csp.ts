/**
 * The Content Security Policy: which scripts, styles and connections the browser may use.
 * Built per request with a fresh nonce, because a static, strict policy is not possible with
 * Next.js 16 (the Phase 4 spike: page data is sent as inline scripts). See docs/adr/0007.
 */

export type CspOptions = {
  /** A fresh random value for this request. Only scripts carrying it may run. */
  nonce: string;
  /** `next dev` needs eval for React's error overlays and inline styles for hot reload. */
  isDevelopment: boolean;
  /** Only upgrade insecure requests over HTTPS, so `next start` still works on localhost. */
  isHttps: boolean;
};

export function buildCsp({ nonce, isDevelopment, isHttps }: CspOptions): string {
  const directives: [string, ...string[]][] = [
    ["default-src", "'self'"],
    // 'strict-dynamic': scripts our nonce-bearing scripts load are trusted; nothing else is.
    [
      "script-src",
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
    ],
    // <style> elements need the nonce in production. (A nonce makes browsers ignore
    // 'unsafe-inline', so development uses 'unsafe-inline' without one.)
    ["style-src", "'self'", isDevelopment ? "'unsafe-inline'" : `'nonce-${nonce}'`],
    // style="..." attributes, which UI libraries use for positioning. They can't run code.
    ["style-src-attr", "'unsafe-inline'"],
    ["img-src", "'self'", "blob:", "data:"],
    ["font-src", "'self'"],
    // The browser only talks to our own server (ADR 0005).
    ["connect-src", "'self'"],
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'"],
    ["frame-ancestors", "'none'"],
  ];
  if (isHttps) directives.push(["upgrade-insecure-requests"]);
  return directives.map((directive) => directive.join(" ")).join("; ");
}

/** 128 random bits, base64. Unpredictable and new for every request. */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}
