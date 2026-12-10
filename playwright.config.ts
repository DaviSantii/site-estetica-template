import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  webServer: { command: "npm run build && npm run preview", port: 4175, reuseExistingServer: false, timeout: 120_000 },
  use: { baseURL: "http://localhost:4175" },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "celular", use: { ...devices["iPhone 13"], browserName: "chromium" } },
  ],
});
