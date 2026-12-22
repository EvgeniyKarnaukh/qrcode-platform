import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests: buy → download → sign in → edit → scan, against a local
 * Supabase (supabase start) and a fake Stripe (e2e/fake-stripe.mjs).
 * CI: .github/workflows/e2e.yml. Locally: see e2e/README.md.
 */
const PORT = 3000;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node e2e/fake-stripe.mjs",
      url: "http://localhost:12111/v1/prices",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "node e2e/fake-domains.mjs",
      url: "http://localhost:12112/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: process.env.E2E_SKIP_BUILD ? "pnpm start" : "pnpm build && pnpm start",
      url: `http://localhost:${PORT}/`,
      env: {
        NODE_OPTIONS: [process.env.NODE_OPTIONS, "--import=./e2e/fake-resend.mjs"].filter(Boolean).join(" "),
        RESEND_API_KEY: "re_e2e_fake",
        SITE_URL: `http://localhost:${PORT}`,
        // Own domains (ADR 0015) against e2e/fake-domains.mjs. No KV settings, so scans use the app route.
        CUSTOM_DOMAINS_TARGET: "customers.ltqr.net",
        CUSTOM_DOMAINS_TEST_BASE: "http://localhost:12112",
        CLOUDFLARE_API_BASE: "http://localhost:12112/client/v4",
        CLOUDFLARE_API_TOKEN: "e2e-fake",
      },
      timeout: 240_000,
      reuseExistingServer: false,
    },
  ],
});
