import { ERROR_MESSAGES } from "@/lib/constants/error-messages";

import { expect, test } from "./fixtures";

test("the skip link is the first thing a keyboard reaches and jumps to the content", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("the header links lead to each page and mark the current one", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("About");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }),
  ).toHaveAttribute("aria-current", "page");
});

test("on a phone, the menu opens, closes with Escape and returns focus", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "The menu button only shows on small screens.");
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  await open.click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(open).toBeFocused();
});

test("the theme choice is remembered after a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch between light and dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  // Rendered by the server from the cookie: correct before any script runs.
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("an unknown address gets a 404 page with a way home", async ({ page, consoleProblems }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  // The browser logs the 404 itself; that one is expected.
  consoleProblems.splice(0);
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("going offline shows a banner, and it goes away when back online", async ({
  page,
  context,
  consoleProblems,
}) => {
  await page.goto("/");
  await context.setOffline(true);
  await expect(page.getByText(ERROR_MESSAGES.OFFLINE)).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText(ERROR_MESSAGES.OFFLINE)).toBeHidden();
  // Requests made while offline fail, and the browser logs each one. Expected here only.
  const unexpected = consoleProblems.filter((p) => !p.includes("ERR_INTERNET_DISCONNECTED"));
  consoleProblems.splice(0, consoleProblems.length, ...unexpected);
});

test("the footer shows the live service status", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toContainText("All systems operational");
});
