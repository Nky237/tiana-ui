import AxeBuilder from "@axe-core/playwright";

import { THEME_COOKIE, THEMES } from "@/lib/theme";

import { expect, test } from "./fixtures";

import type { Page } from "@playwright/test";

const PAGES = ["/", "/about", "/contact", "/privacy", "/terms", "/style-guide"] as const;

/** WCAG 2.2 A and AA: the level the README promises. */
async function violations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  // Just the rule and where it failed: readable in a CI log.
  return results.violations.map((v) => ({ rule: v.id, where: v.nodes.map((n) => n.target) }));
}

for (const theme of THEMES) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ context, baseURL }) => {
      await context.addCookies([{ name: THEME_COOKIE, value: theme, url: baseURL ?? "" }]);
    });

    for (const path of PAGES) {
      test(`${path} meets WCAG 2.2 AA`, async ({ page }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        expect(await violations(page)).toEqual([]);
      });
    }

    test("the contact form with errors showing meets WCAG 2.2 AA", async ({ page }) => {
      await page.goto("/contact");
      await page.getByRole("button", { name: "Send message" }).click();
      await expect(page.getByRole("alert").first()).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });
  });
}
