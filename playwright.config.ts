import { defineConfig, devices } from "@playwright/test";

const port = 3220;
const matomoStubPort = 3221;
const baseURL = `http://localhost:${port}`;

/** Allows using a preinstalled browser instead of the one Playwright downloads */
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node tests/e2e/matomo-stub.mjs",
      url: `http://localhost:${matomoStubPort}`,
      env: { MATOMO_STUB_PORT: String(matomoStubPort) },
      reuseExistingServer: !process.env.CI,
    },
    {
      // NOTE: expects the application to be already built using
      // `npm run build:e2e`
      command: `npm run start -- -p ${port}`,
      url: baseURL,
      env: { MATOMO_ORIGIN: `http://localhost:${matomoStubPort}` },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
