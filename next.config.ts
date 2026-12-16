import { parseServerEnv } from "./src/config/env-schema";
import { assertNoPlaceholders } from "./src/lib/placeholders";
import { securityHeaders } from "./src/lib/security/headers";

import type { NextConfig } from "next";

// Fails `next dev`, `next build` and `next start` straight away if a setting is missing or
// invalid, instead of at the first request in production. Values are never printed.
// `next typegen` (run by lint and typecheck) loads this file too, but only reads route files,
// so it is skipped: linting and type-checking need no real settings. See docs/adr/0010.
if (!process.argv.includes("typegen")) {
  const env = parseServerEnv(process.env);
  // A production deploy can't go live with "[COMPANY NAME]" in it. See docs/adr/0014.
  if (env.APP_ENV === "production") assertNoPlaceholders();
}

const nextConfig: NextConfig = {
  // Automatic memoisation; no hand-written useMemo/useCallback. See docs/adr/0004.
  reactCompiler: true,

  // Internal links are type-checked: a renamed route breaks the build, not production.
  typedRoutes: true,

  // Don't advertise the framework in response headers.
  poweredByHeader: false,

  // Security headers on every response, files included. The CSP is set per request in
  // src/proxy.ts because it carries a fresh nonce. See docs/adr/0012.
  headers() {
    return Promise.resolve([{ source: "/:path*", headers: securityHeaders() }]);
  },

  // Cache Components (Partial Prerendering) stays OFF: it can't work with a nonce-based CSP,
  // and the Phase 4 spike showed a static, strict CSP isn't possible. See docs/adr/0007.
};

export default nextConfig;
