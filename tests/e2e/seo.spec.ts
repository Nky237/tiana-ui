import { expect, test } from "./fixtures";

const PAGES = [
  { path: "/", title: /^\[SITE NAME\]: / },
  { path: "/about", title: "About · [SITE NAME]" },
  { path: "/contact", title: "Contact · [SITE NAME]" },
  { path: "/privacy", title: "Privacy policy · [SITE NAME]" },
  { path: "/terms", title: "Terms of use · [SITE NAME]" },
] as const;

for (const { path, title } of PAGES) {
  test(`${path} has its title, description, canonical URL and preview image`, async ({
    page,
    baseURL,
  }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
    // Next.js writes the home page's canonical URL without the trailing slash.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new URL(path, baseURL).href.replace(/\/$/, ""),
    );
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toBeTruthy();
    const imageResponse = await page.request.get(image ?? "");
    expect(imageResponse.headers()["content-type"]).toBe("image/png");
  });
}

test("the sitemap lists every page", async ({ request, baseURL }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const { path } of PAGES) {
    expect(sitemap).toContain(`<loc>${new URL(path, baseURL).href}</loc>`);
  }
});

test("a non-production build keeps crawlers out and pages unindexed", async ({ page, request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("every page has exactly one main heading", async ({ page }) => {
  for (const { path } of PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  }
});
