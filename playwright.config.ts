import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests against a real production build, the same code visitors get. The mock backend
 * (API_MOCK) makes every flow, including failures, work without a real backend.
 * See docs/adr/0016-browser-testing.md.
 */
const PORT = 3100;
const BASE_URL = `http://localhost:${String(PORT)}`;
const IS_CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // A stray test.only must never pass CI by skipping everything else.
  forbidOnly: IS_CI,
  // One retry in CI, so a slow runner can't fail the build, while a retry is still reported.
  retries: IS_CI ? 1 : 0,
  reporter: IS_CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    // No animations: axe would otherwise measure colour contrast halfway through a fade-in.
    contextOptions: { reducedMotion: "reduce" },
  },
  // Desktop and a phone: the header menu, layout and tap targets differ between them.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `pnpm build && pnpm exec next start -p ${String(PORT)}`,
    url: BASE_URL,
    // Builds first, so allow time. Locally, a server already running on the port is reused.
    timeout: 240_000,
    reuseExistingServer: !IS_CI,
    env: {
      SITE_URL: BASE_URL,
      API_BASE_URL: "https://api.example.com",
      API_MOCK: "true",
    },
  },
});
