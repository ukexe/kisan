import { defineConfig, devices } from "@playwright/test";

const reviewerPassword = process.env.KS_REVIEWER_PASSWORD ?? "KISAN-DEMO-2026";
const sessionSecret = process.env.DEMO_SESSION_SECRET ?? "playwright-only-reviewer-session-secret";
const adminSecret = process.env.DEMO_ADMIN_SECRET ?? "playwright-only-admin-secret";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:8787",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "mobile-360",
      use: {
        ...devices["Pixel 5"],
        viewport: { width: 360, height: 800 },
      },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: [
          "pnpm --filter @ks/web build",
          [
            'pnpm exec wrangler dev --config "wrangler.e2e.jsonc" --port 8787',
            `--var "KS_REVIEWER_PASSWORD:${reviewerPassword}"`,
            `--var "DEMO_SESSION_SECRET:${sessionSecret}"`,
            `--var "DEMO_ADMIN_SECRET:${adminSecret}"`,
          ].join(" "),
        ].join(" && "),
        url: "http://127.0.0.1:8787/ready",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
