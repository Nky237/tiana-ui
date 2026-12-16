import { NextResponse, type NextRequest } from "next/server";

import { IS_DEVELOPMENT } from "@/config/runtime";
import { buildCsp, createNonce } from "@/lib/security/csp";

/**
 * Runs before every page request. Gives the request a fresh nonce and the matching Content
 * Security Policy. Next.js reads the policy from the request, finds the nonce and puts it on
 * its own scripts, so only our scripts can run. See docs/adr/0007.
 */
export function proxy(request: NextRequest): NextResponse {
  const nonce = createNonce();
  const csp = buildCsp({
    nonce,
    isDevelopment: IS_DEVELOPMENT,
    isHttps: request.nextUrl.protocol === "https:",
  });

  const requestHeaders = new Headers(request.headers);
  // For our own code that must tag an inline script (e.g. a theme script): headers().get("x-nonce").
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only: not API routes (JSON), not built files, not the favicon. The trailing
      // slashes matter: without them, a page such as /apiary would be skipped too.
      source: "/((?!api/|_next/static/|_next/image|favicon.ico).*)",
      // Link prefetches render no HTML, so they need no nonce.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
