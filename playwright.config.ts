import { defineConfig, devices } from "@playwright/test";

const url = "http://127.0.0.1:4173";
const crossBrowser = process.env.PLAYWRIGHT_ALL_BROWSERS === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: process.env.CI ? 2 : undefined,
  webServer: { command: "npm run preview", url, reuseExistingServer: !process.env.CI },
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 320, height: 740 } } },
    ...(crossBrowser ? [
      { name: "firefox", use: { ...devices["Desktop Firefox"] } },
      { name: "webkit", use: { ...devices["Desktop Safari"] } },
    ] : []),
  ],
});
