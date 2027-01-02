// Which end-to-end tests a pull request runs (approved by the founder, 28 Dec 2026).
//
// Small visual changes (drawings, texts, spacing) get a short run: the tests of the pages they
// touch, plus a fixed baseline (accessibility, links, languages, long text, footer, consent).
// Payment, sign-in, code redirects, data, dependencies, test tooling and large updates get the
// full suite. Every push to main runs the full suite as well, so nothing goes unchecked for long.
// In any doubt the answer is "full": a path this file does not know runs everything.
//
// CLI: node scripts/e2e-scope.mjs <base-sha> <head-sha> [labels...]  → prints "full" or spec paths.

/** Always run in a short run. */
export const BASELINE = [
  "e2e/accessibility.spec.ts",
  "e2e/links.spec.ts",
  "e2e/languages.spec.ts",
  "e2e/long-text.spec.ts",
  "e2e/footer.spec.ts",
  "e2e/consent.spec.ts",
];

/** Any match runs the full suite: money, sign-in, redirects, data, build and test tooling. */
const FULL = [
  /^modules\//,
  /^workers\//,
  /^supabase\//,
  /^app\/qr\//,
  /^app\/api\//,
  /^app\/auth\//,
  /^app\/_lib\//,
  /^app\/(robots|sitemap)\.ts$/,
  /(^|\/)actions\.ts$/,
  /(^|\/)[\w-]*-actions\.ts$/,
  /(^|\/)route\.ts$/,
  /^proxy\.ts$/,
  /^app\/\[lang\]\/layout\.tsx$/,
  /^app\/\[lang\]\/(login|create|pricing|packs|cancel|invite|transfer|admin)\//,
  /^app\/\[lang\]\/dashboard\/(plan|cancelled|export|export-data)\//,
  /^app\/_components\/(consent|support-email)\//,
  /^messages\/(emails|emails-safety|consent|login|pricing|packs|cancel)\//,
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /^next\.config\./,
  /^tsconfig/,
  /^vercel\.json$/,
  /^playwright\.config\./,
  /^lighthouserc/,
  /^\.github\//,
  /^scripts\//,
  /^e2e\/(?!.*\.spec\.ts$)/, // helpers, fakes, fixtures
];

/** Paths a short run knows, and the page tests they add. */
const AREAS = [
  [/^(docs\/|.*\.md$|AGENTS\.md$|CLAUDE\.md$)/, []],
  [/^public\//, []],
  [/^app\/(favicon\.ico|icon\.svg|apple-icon\.png)$/, []],
  [/^app\/\[lang\]\/page\.tsx$/, ["new-look-home", "turtle-frame"]],
  [/^app\/_components\/(home\/|free-generator\.tsx|turtle\.tsx|code-picture\.tsx|style\/)/, ["new-look-home", "turtle-frame", "new-look-buy"]],
  [/^app\/_components\/(generator|landing)\//, ["new-look-landing", "gs1", "new-look-home"]],
  [/^app\/\[lang\]\/[\w-]*-(qr-code-generator|digital-link-generator)\//, ["new-look-landing", "gs1"]],
  [/^app\/\[lang\]\/(dynamic-qr-code|qr-code-for-[\w-]+)\//, ["new-look-landing"]],
  [/^app\/_components\/(site-chrome|language-switcher|icon|use-icons|chrome-classes|canceled-notice)\.tsx?$/, ["new-look-menu", "new-look-home", "new-look-codes"]],
  [/^app\/_components\/legal-page\.tsx$/, ["new-look-rest"]],
  [/^app\/_components\/account\//, ["new-look-codes", "new-look-menu", "new-look-clients", "new-look-receipts"]],
  [/^app\/\[lang\]\/globals\.css$/, ["new-look-home", "new-look-menu", "new-look-codes", "new-look-rest"]],
  [/^app\/\[lang\]\/(help|faq)\//, ["new-look-help", "help"]],
  [/^app\/\[lang\]\/(support|report|codex|developers|terms|privacy|dpa|refund-policy|digest)\//, ["new-look-rest", "support-email"]],
  [/^app\/\[lang\]\/(not-found\.tsx|\[\.\.\.missing\]\/)/, ["new-look-rest"]],
  [/^app\/\[lang\]\/dashboard\/(page\.tsx|code-card\.tsx|code-list-controls\.tsx|compact-row\.tsx|credits-bar\.tsx|data-row\.tsx|account-notice\.tsx|subscription-card\.tsx|organization\.tsx|your-data\.tsx)$/, ["new-look-codes", "new-look-many-codes", "dashboard-organization"]],
  [/^app\/\[lang\]\/dashboard\/(design-editor\.tsx|codes\/)/, ["new-look-codes", "new-look-kits", "turtle-frame", "purpose-settings", "page-editor", "page-requests", "connections", "calendar-booking", "code-purpose"]],
  [/^app\/\[lang\]\/dashboard\/brand-kits\//, ["new-look-kits"]],
  [/^app\/\[lang\]\/dashboard\/bulk\//, ["new-look-many-codes"]],
  [/^app\/\[lang\]\/dashboard\/clients\//, ["new-look-clients", "agency-ui"]],
  [/^app\/\[lang\]\/dashboard\/team\//, ["new-look-team"]],
  [/^app\/\[lang\]\/dashboard\/scans\//, ["new-look-scans"]],
  [/^app\/\[lang\]\/dashboard\/receipts\//, ["new-look-receipts", "plan-receipts"]],
  [/^app\/\[lang\]\/dashboard\/domains\//, ["new-look-domain"]],
  [/^app\/\[lang\]\/dashboard\/api\//, ["new-look-api"]],
  [/^messages\/page\//, ["hosted-page", "page-requests"]],
  [/^messages\/requests\//, ["page-requests"]],
  [/^app\/\[lang\]\/(dashboard\/requests|form-privacy)\//, ["page-requests"]],
  [/^app\/\[lang\]\/dashboard\/connections\//, ["connections", "crm", "calendar-booking"]],
  [/^messages\/booking\//, ["calendar-booking"]],
  [/^messages\/connections\//, ["connections", "crm", "calendar-booking"]],
  [/^messages\/home\//, ["new-look-home"]],
  [/^messages\/(generator|code-style|landing|gs1|seo)\//, ["new-look-landing", "new-look-home"]],
  [/^messages\/(site|site-chrome)\//, ["new-look-menu", "new-look-home"]],
  [/^messages\/(help|faq)\//, ["new-look-help", "help"]],
  [/^messages\/(support|support-email|report|codex|api|safety)\//, ["new-look-rest", "support-email"]],
  [/^messages\/(dashboard|dashboard-team|workspaces|brand-kits|bulk-report|domains|receipts|analytics|data-export)\//, ["new-look-codes", "new-look-clients", "new-look-team", "new-look-kits"]],
];

/** More files than this, not counting translations and docs (specs, pictures, plans), is a large update: full suite. */
export const LARGE = 25;

/**
 * @param {string[]} files changed paths
 * @param {{ labels?: string[], event?: string }} [context]
 * @returns {"full" | string[]} spec paths for a short run
 */
export function e2eScope(files, { labels = [], event = "pull_request" } = {}) {
  if (event !== "pull_request" || labels.includes("full-e2e") || files.length === 0) return "full";
  if (files.filter((file) => !/^(messages|docs)\//.test(file)).length > LARGE) return "full";
  const specs = new Set(BASELINE);
  for (const file of files) {
    if (FULL.some((rule) => rule.test(file))) return "full";
    if (/^e2e\/[\w-]+\.spec\.ts$/.test(file)) { specs.add(file); continue; }
    const area = AREAS.find(([rule]) => rule.test(file));
    if (!area) return "full";
    for (const name of area[1]) specs.add(`e2e/${name}.spec.ts`);
  }
  return [...specs].sort();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { execFileSync } = await import("node:child_process");
  const [base, head, ...labels] = process.argv.slice(2);
  let files = [];
  try {
    files = execFileSync("git", ["diff", "--name-only", `${base}...${head}`], { encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    files = []; // no history to compare: full suite
  }
  const scope = e2eScope(files, { labels, event: process.env.GITHUB_EVENT_NAME ?? "pull_request" });
  process.stdout.write(scope === "full" ? "full\n" : `${scope.join(" ")}\n`);
}
