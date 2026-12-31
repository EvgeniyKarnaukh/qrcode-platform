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
    {command:"node e2e/fake-calendar.mjs",url:"http://localhost:12116/health",reuseExistingServer:!process.env.CI},
    {command:"node e2e/fake-crm.mjs",url:"http://localhost:12115/health",reuseExistingServer:!process.env.CI},
    {command:"node e2e/fake-connections.mjs",url:"http://localhost:12114/health",reuseExistingServer:!process.env.CI},
    {
      command: "node e2e/fake-stripe.mjs",
      url: "http://localhost:12111/v1/prices",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "node e2e/fake-domains.mjs",
      url: "http://localhost:12113/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "node e2e/fake-r2.mjs",
      url: "http://localhost:12112/__objects",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: process.env.E2E_SKIP_BUILD ? "pnpm start" : "pnpm build && pnpm start",
      url: `http://localhost:${PORT}/`,
      env: {
        NODE_OPTIONS: [process.env.NODE_OPTIONS, "--import=./e2e/fake-resend.mjs"].filter(Boolean).join(" "),
        RESEND_API_KEY: "re_e2e_fake",
        PAGE_FORMS: "on",
        CONNECTIONS_KEY: Buffer.alloc(32,42).toString("base64"),
        CONNECTIONS_TEST_RECEIVER: "http://localhost:12114/events",
        CRM_TEST_BASE:"http://localhost:12115",
        CALENDAR_TEST_BASE:"http://localhost:12116",CALENDAR_PUBLIC:"on",
        GOOGLE_CALENDAR_CLIENT_ID:"fixture",GOOGLE_CALENDAR_CLIENT_SECRET:"fixture",
        MICROSOFT_CLIENT_ID:"fixture",MICROSOFT_CLIENT_SECRET:"fixture",
        HUBSPOT_CLIENT_ID:"fixture",HUBSPOT_CLIENT_SECRET:"fixture",
        PIPEDRIVE_CLIENT_ID:"fixture",PIPEDRIVE_CLIENT_SECRET:"fixture",
        ZOHO_CLIENT_ID:"fixture",ZOHO_CLIENT_SECRET:"fixture",
        SALESFORCE_CONNECTIONS:"on",
        TRUSTPILOT_AFS_EMAIL: "trustpilot-afs@example.com",
        SITE_URL: `http://localhost:${PORT}`,
        NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-E2ETEST",
        NEXT_PUBLIC_GOOGLE_ADS_ID: "AW-123456789",
        NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL: "E2E",
        // Own domains (ADR 0015) and the token check, against e2e/fake-domains.mjs.
        CUSTOM_DOMAINS_TARGET: "customers.ltqr.net",
        CUSTOM_DOMAINS_TEST_BASE: "http://localhost:12113",
        CLOUDFLARE_API_BASE: "http://localhost:12113/client/v4",
        CLOUDFLARE_API_TOKEN: "e2e-token",
        // Logo storage (ADR 0013). No KV namespace, so redirects keep using the app fallback.
        CLOUDFLARE_ACCOUNT_ID: "e2e",
        R2_ENDPOINT: "http://localhost:12112",
        R2_BUCKET: "e2e-files",
      },
      timeout: 240_000,
      reuseExistingServer: false,
    },
  ],
});
