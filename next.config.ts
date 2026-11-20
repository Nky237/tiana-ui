import type { NextConfig } from "next";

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
