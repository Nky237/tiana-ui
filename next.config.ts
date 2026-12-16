import { parseServerEnv } from "./src/config/env-schema";

import type { NextConfig } from "next";

// Fails `next dev`, `next build` and `next start` straight away if a setting is missing or
// invalid, instead of at the first request in production. Values are never printed.
// `next typegen` (run by lint and typecheck) loads this file too, but only reads route files,
// so it is skipped: linting and type-checking need no real settings. See docs/adr/0010.
if (!process.argv.includes("typegen")) parseServerEnv(process.env);

const nextConfig: NextConfig = {
  // Automatic memoisation; no hand-written useMemo/useCallback. See docs/adr/0004.
  reactCompiler: true,

  // Internal links are type-checked: a renamed route breaks the build, not production.
  typedRoutes: true,

  // Don't advertise the framework in response headers.
  poweredByHeader: false,

  // Cache Components is deliberately OFF until the CSP spike in Phase 4 decides
  // between hash-based CSP (keeps prerendering) and nonce-based CSP (dynamic rendering).
  // See docs/adr/0007-content-security-policy-strategy.md.
};

export default nextConfig;
