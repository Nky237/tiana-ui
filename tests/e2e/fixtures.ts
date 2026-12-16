import { test as base, expect } from "@playwright/test";

/**
 * Every browser test uses this `test`:
 * - It fails if the page logs an error or warning, or if Chrome records a CSP issue. Blocked
 *   scripts and styles, failed requests and React errors all show up there, so no test has to
 *   remember to check for them. (Some CSP blocks never reach the console: a library that
 *   catches its own error only shows up in Chrome's Issues panel, hence both.)
 * - Each test gets its own visitor IP, so the contact form's rate limit (per IP) never
 *   carries over from one test to another.
 */
export const test = base.extend<{ consoleProblems: string[] }>({
  extraHTTPHeaders: async ({}, use, testInfo) => {
    // Unique per test, repeat and retry: a retried test starts with a fresh rate limit.
    const visitor = `e2e-${testInfo.testId}-${String(testInfo.repeatEachIndex)}-${String(testInfo.retry)}`;
    await use({ "x-forwarded-for": visitor });
  },

  consoleProblems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      const devtools = await page.context().newCDPSession(page);
      devtools.on("Audits.issueAdded", ({ issue }) => {
        const csp = issue.details.contentSecurityPolicyIssueDetails;
        if (csp) {
          problems.push(
            `CSP issue: ${csp.contentSecurityPolicyViolationType} (${csp.violatedDirective}) at ${csp.sourceCodeLocation?.url ?? "inline"}`,
          );
        }
      });
      await devtools.send("Audits.enable");
      page.on("console", (message) => {
        if (message.type() === "error" || message.type() === "warning") {
          problems.push(`${message.type()}: ${message.text()}`);
        }
      });
      page.on("pageerror", (error) => problems.push(`exception: ${error.message}`));
      await use(problems);
      expect(problems, "console errors, warnings or CSP violations").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
