// Lighthouse CI: speed, accessibility and best-practice budgets on a phone profile.
// Runs against the production build made by `pnpm test:e2e` (run that first).
// Why these numbers: docs/adr/0016-browser-testing.md

const BASE_URL = "http://localhost:3100";

const config = {
  ci: {
    collect: {
      startServerCommand: "pnpm exec next start -p 3100",
      startServerReadyPattern: "Ready",
      url: ["/", "/about", "/contact", "/privacy"].map((path) => BASE_URL + path),
      // The median of 3 runs: one slow run on a busy machine can't fail the build.
      numberOfRuns: 3,
      // Lighthouse's default: a mid-range phone on a slow 4G connection.
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        // Core Web Vitals, at Google's "good" thresholds.
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["error", { maxNumericValue: 200 }],
        // JavaScript per page (compressed bytes). Raise only on purpose, in a reviewed PR.
        "resource-summary:script:size": ["error", { maxNumericValue: 300_000 }],
        // The SEO category isn't scored: test builds are noindex on purpose (ADR 0015), which
        // Lighthouse counts against it. The Playwright SEO tests check the tags instead.
      },
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};

export default config;
