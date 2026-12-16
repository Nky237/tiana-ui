import { ERROR_MESSAGES } from "@/lib/constants/error-messages";

import { expect, test } from "./fixtures";

import type { Page } from "@playwright/test";

/**
 * The contact form end to end: browser checks, the Server Action, the HTTP client and the mock
 * backend (src/services/mock-backend.ts), whose special email domains trigger each failure.
 */
async function fillForm(page: Page, email: string) {
  await page.getByLabel("Full name").fill("Ada Lovelace");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("combobox", { name: "Topic" }).click();
  await page.getByRole("option", { name: "Sales" }).click();
  await page.getByLabel("Message", { exact: true }).fill("Hello, this is a test message.");
  await page.getByLabel("I agree").check();
}

const send = (page: Page) => page.getByRole("button", { name: "Send message" }).click();

test.beforeEach(async ({ page }) => {
  await page.goto("/contact");
});

test("an empty form shows every problem and focuses the first field", async ({ page }) => {
  await send(page);
  await expect(page.getByRole("alert").first()).toHaveText(ERROR_MESSAGES.VALIDATION);
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByText("Choose a topic.")).toBeVisible();
  await expect(page.getByText("Tick the box so we can reply to you.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
});

test("a server-side field error lands on the right field", async ({ page }) => {
  await fillForm(page, "ada@taken.example");
  await send(page);
  await expect(page.getByText("This address can't receive replies. Try another.")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
});

test("when the backend is down, the visitor is told and nothing typed is lost", async ({
  page,
}) => {
  await fillForm(page, "ada@down.example");
  await send(page);
  // The HTTP client retries first, so this takes a few seconds.
  await expect(page.getByText(ERROR_MESSAGES.UNAVAILABLE)).toBeVisible({ timeout: 25_000 });
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(
    "Hello, this is a test message.",
  );
});

test("a valid message is sent and the visitor gets a reference", async ({ page }) => {
  await fillForm(page, "ada@example.com");
  await send(page);
  const thanks = page.getByRole("status").filter({ hasText: "Thank you" });
  await expect(thanks).toBeVisible();
  await expect(thanks).toContainText(/C-[0-9A-F]{8}/);
});

test("too many messages from one visitor are refused", async ({ page }) => {
  await fillForm(page, "ada@taken.example");
  // The limit is 5 per 10 minutes; each attempt reaches the server and is counted.
  for (let attempt = 1; attempt <= 5; attempt++) {
    await send(page);
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  }
  await send(page);
  await expect(page.getByRole("alert").first()).toHaveText(ERROR_MESSAGES.RATE_LIMITED);
});
