# ADR 0016: Browser tests, accessibility checks and Lighthouse budgets

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

Unit tests (ADR 0009) prove the parts work. They can't prove that a visitor can use the site in a real browser with the real CSP, or that pages stay accessible and fast as the site changes. The first run of the browser tests proved the point: it found three problems that unit tests couldn't see:

- Radix's scroll lock and Select added inline styles that the CSP blocked.
- Zod tried `new Function`, which the CSP blocked silently.
- The red button failed colour contrast in dark mode.

## Decision

- **Playwright** runs the browser tests in `tests/e2e/` against a **production build**, with the mock backend (`API_MOCK`, ADR 0014). It uses Chromium on two profiles, desktop and a phone (Pixel 7), because the header, layout and tap targets differ between them.
- **Every test fails on any browser problem**, through one shared fixture (`tests/e2e/fixtures.ts`), so no test has to remember to check:
  - console errors and warnings;
  - uncaught exceptions;
  - **CSP issues from Chrome's Issues panel**. Some CSP blocks never reach the console (a library that catches its own error), so the fixture reads the Issues panel too.
- **Each test is a different visitor** (its own IP), so the contact form's rate limit never leaks between tests, repeats or retries.
- **What's covered:**
  - **axe (WCAG 2.2 A and AA)** on every page in light and dark themes, plus the contact form with errors showing.
  - **The contact form end to end:** the empty form, a server field error, the backend down, success, and the rate limit.
  - **Navigation:** the skip link, header links and `aria-current`, and the phone menu (Escape returns focus).
  - **Other behaviour:** the theme remembered after a reload, the 404 page, the offline banner, and the live status badge.
  - **SEO tags, sitemap and robots.**
- **Lighthouse CI** runs after the browser tests, on the same build, with a simulated mid-range phone on slow 4G. It takes the median of 3 runs and fails the build if any page misses a budget:
  - performance at least 90, accessibility 100, best practices at least 95;
  - Core Web Vitals at Google's "good" thresholds: LCP 2.5 s, CLS 0.1, TBT 200 ms;
  - at most 300 KB of JavaScript per page, compressed.
  - The SEO score isn't checked, because test builds are `noindex` on purpose (ADR 0015).
- **CI:** a separate `e2e` job, in parallel with the quality job. Its reports and traces are uploaded only when it fails, and kept for 7 days.
- **Locally:** `pnpm test:e2e`, then `pnpm lighthouse`. Neither is part of `pnpm check`, which stays fast for every commit.

## Alternatives considered

- **Cypress:** slower, a single browser tab per test, and parallel runs are a paid service. Playwright is free, parallel, and has device profiles built in.
- **Vitest Browser Mode:** good for testing a component in a browser, but it doesn't run a whole built site with its server, proxy and CSP.
- **pa11y:** accessibility only, with its own runner. axe inside Playwright checks pages in the states the tests put them in (errors showing, dark theme).
- **Lighthouse budgets without LHCI** (a script around `lighthouse`): LHCI already handles the server, repeat runs, medians, assertions and reports.
- **Firefox and WebKit too:** triples the run time. Chromium covers most visitors, and the code uses no engine-specific features. Add them per site if its audience needs it.

## Consequences

- Three dev-only packages: `@playwright/test`, `@axe-core/playwright` and `@lhci/cli` (exact versions, at least 7 days old). One app dependency: `get-nonce`, already installed by Radix and now listed so our code can set the nonce (ADR 0007). Lighthouse CI is the heaviest; it never ships to visitors.
- `pnpm exec playwright install chromium` downloads a test browser (about 100 MB) outside the project.
- The budgets are set from measured results (performance 100, accessibility 100, best practices 100, at most 266 KB of JavaScript on the contact page) with headroom. Raising one is a deliberate change in a reviewed PR.
- The browser tests add about a minute to CI (build, about 15 s of tests, then Lighthouse).
