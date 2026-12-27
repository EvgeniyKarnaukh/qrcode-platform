import { createHash, randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { href, LOCALES } from "@/modules/i18n";
import { API_ERRORS } from "@/modules/api";
import { CODEX_RULES } from "../app/_lib/codex";
import { SAMPLES } from "../app/[lang]/developers/samples";
import { localDb, uniqueEmail } from "./helpers";
import { captureC27, dismissCookies } from "./new-look-c27-helpers";
import legalMain from "./fixtures/c36-main-legal.json";

const legal = ["terms", "refund-policy", "privacy", "dpa"] as const;
const pages = ["support", "report", "faq", "codex", "developers", ...legal, "not-a-real-page-c36"];
const width = (project: string) => project === "mobile" ? 360 : 1280;

async function openRows(page: Page, id: string) {
  const summaries = page.getByTestId(id);
  for (const summary of await summaries.all()) {
    if (!await summary.evaluate(el => (el.parentElement as HTMLDetailsElement).open)) await summary.click();
  }
}

async function fixture() {
  const db = localDb();
  const user = await db.auth.admin.createUser({ email: uniqueEmail("c36"), email_confirm: true });
  expect(user.error).toBeNull();
  const owner = user.data.user!.id;
  const slug = `r${randomUUID().replaceAll("-", "").slice(0, 10)}`;
  const result = await db.from("codes").insert({ owner_id: owner, slug, name: "Report test", destination: "https://example.com/report", status: "active", paid_at: new Date().toISOString() }).select("id").single();
  expect(result.error).toBeNull();
  return { db, slug, codeId: result.data!.id, owner };
}

test("Report: mouse, keyboard, returned values and errors; genuine report stored", async ({ page }, info) => {
  test.setTimeout(120_000);
  const { db, slug, codeId, owner } = await fixture();
  try {
    await page.setViewportSize({ width: width(info.project.name), height: 800 });
    await page.goto("/report");
    await dismissCookies(page);
    const code = page.getByTestId("report-code"), submit = page.getByTestId("report-submit");
    await expect(page.getByTestId("report-category-phishing")).toBeChecked();
    await expect(page.getByTestId("report-optional")).not.toHaveAttribute("open", "");
    await captureC27(page, "report-closed");
    await code.fill("bad link!");
    await submit.click();
    await expect(page.getByTestId("report-error")).toBeVisible();
    await expect(code).toBeFocused();
    await captureC27(page, "report-bad-link");
    await code.fill(`ltqr.net/${slug}`);
    await page.getByTestId("report-category-malware").check();
    await page.getByTestId("report-more").focus();
    await page.keyboard.press("Enter");
    await captureC27(page, "report-optional-open");
    await page.getByTestId("report-details").fill("A test report");
    await page.getByTestId("report-email").fill("not-an-email");
    await submit.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("report-error")).toBeVisible();
    await expect(page.getByTestId("report-email")).toBeFocused();
    await expect(page.getByTestId("report-optional")).toHaveAttribute("open", "");
    await expect(page.getByTestId("report-details")).toHaveValue("A test report");
    await expect(page.getByTestId("report-category-malware")).toBeChecked();
    await captureC27(page, "report-bad-email");
    await page.getByTestId("report-email").fill("reporter@example.com");
    await submit.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("report-done")).toBeVisible();
    await captureC27(page, "report-done");
    await page.goto(`/report?code=${slug}`);
    await expect(code).toHaveValue(slug);
    await submit.click();
    await expect(page.getByTestId("report-done")).toBeVisible();
    const stored = await db.from("abuse_reports").select("category,details,reporter_email").eq("code_id", codeId);
    expect(stored.error).toBeNull();
    expect(stored.data).toEqual(expect.arrayContaining([
      { category: "malware", details: "A test report", reporter_email: "reporter@example.com" },
      { category: "phishing", details: null, reporter_email: null },
    ]));
    expect(stored.data).toHaveLength(2);
  } finally {
    await db.from("abuse_reports").delete().eq("code_id", codeId);
    await db.from("codes").delete().eq("id", codeId);
    await db.auth.admin.deleteUser(owner);
  }
});

test.describe("No JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("native report form submits to the server", async ({ page }) => {
    const { db, slug, codeId, owner } = await fixture();
    try {
      await page.goto("/report");
      await page.getByTestId("report-code").fill("bad link!");
      await page.getByTestId("report-submit").click();
      await expect(page.getByTestId("report-error")).toBeVisible();
      await expect(page.getByTestId("report-code")).toHaveValue("bad link!");
      await page.getByTestId("report-code").fill(slug);
      await page.getByTestId("report-submit").click();
      await expect(page.getByTestId("report-done")).toBeVisible();
      const stored = await db.from("abuse_reports").select("id").eq("code_id", codeId);
      expect(stored.data).toHaveLength(1);
    } finally {
      await db.from("abuse_reports").delete().eq("code_id", codeId);
      await db.from("codes").delete().eq("id", codeId);
      await db.auth.admin.deleteUser(owner);
    }
  });
});

test("Every FAQ and rule anchor resolves; API samples copy exactly; every contents link targets a heading", async ({ page, context }, info) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: width(info.project.name), height: 800 });
  await page.goto("/faq");
  await dismissCookies(page);
  const groups = await page.getByTestId("faq-group").evaluateAll(els => els.map(el => el.id));
  expect(groups).toHaveLength(3);
  for (const id of groups) {
    await page.goto(`/faq#${id}`);
    const group = page.getByTestId("faq-group").nth(groups.indexOf(id));
    await expect(group).toHaveAttribute("id", id);
    await expect(group).toBeInViewport();
  }
  await captureC27(page, "faq-closed");
  await openRows(page, "faq-summary");
  await captureC27(page, "faq-open");
  for (const rule of CODEX_RULES) {
    await page.goto(`/codex#${rule.id}`);
    const index = CODEX_RULES.indexOf(rule);
    await expect(page.getByTestId("codex-rule").nth(index)).toHaveAttribute("open", "");
  }
  await page.goto("/codex");
  await captureC27(page, "rules-closed");
  await openRows(page, "codex-summary");
  await openRows(page, "codex-plan-summary");
  await captureC27(page, "rules-open-and-continuity");
  await page.goto("/developers");
  await captureC27(page, "developers-closed");
  await openRows(page, "api-endpoint-summary");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const samples = Object.values(SAMPLES);
  const rendered = page.getByTestId("api-code-sample");
  expect(await rendered.allTextContents()).toEqual(samples);
  for (let i = 0; i < samples.length; i++) {
    await page.getByTestId("api-copy-sample").nth(i).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(samples[i]);
  }
  expect(await page.getByTestId("api-error-table").evaluate(el => Array.from(el.querySelectorAll("tbody tr"), row => Array.from(row.querySelectorAll("td"), cell => cell.textContent)))).toEqual(
    Object.entries(API_ERRORS).sort((a,b) => a[1].status-b[1].status).map(([code, value]) => [String(value.status), code]));
  await captureC27(page, "developers-open");
  for (const path of legal) {
    await page.goto(`/${path}`);
    const desktop = info.project.name !== "mobile";
    await captureC27(page, `${path}-closed`);
    if (!desktop) await page.getByTestId("legal-contents-summary").click();
    const nav = page.getByTestId(desktop ? "legal-contents-desktop" : "legal-contents");
    const headings = await page.getByTestId("legal-heading").evaluateAll(els => els.map(el => ({ id: el.id, text: el.textContent })));
    const links = nav.getByTestId("legal-contents-link");
    expect(await links.evaluateAll(els => els.map(el => ({ id: el.getAttribute("href")!.slice(1), text: el.textContent })))).toEqual(headings);
    for (const link of await links.all()) {
      const target = await link.getAttribute("href");
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${target}$`));
    }
    await captureC27(page, `${path}-contents`);
  }
  await page.goto("/support");
  await captureC27(page, "support");
  await page.getByTestId("write-email-show").click();
  await expect(page.getByTestId("write-email")).toBeVisible();
  await captureC27(page, "support-address");
  await page.goto("/not-a-real-page-c36");
  await expect(page.getByTestId("not-found-title")).toBeVisible();
  await captureC27(page, "not-found");
});

test("Server HTML legal words match the pre-change main snapshot (all ten locales)", async ({ page, request }) => {
  test.setTimeout(120_000);
  for (const locale of LOCALES) for (const path of legal) {
    const response = await request.get(href(locale, `/${path}`));
    expect(response.ok()).toBe(true);
    const text = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      const main = doc.querySelector("main")!;
      main.querySelectorAll("script,template,form,[data-testid=legal-contents-mobile],[data-testid=legal-contents-desktop]").forEach(el => el.remove());
      return main.textContent!.replace(/\s+/gu, " ").trim();
    }, await response.text());
    expect(createHash("sha256").update(text).digest("hex"), `${locale}/${path}`).toBe(legalMain[`${locale}/${path}`]);
    await response.dispose();
  }
});

for (const locale of LOCALES) {
  test(`Every rest page at 320px in ${locale}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of pages) {
      await page.goto(href(locale, `/${path}`));
      await dismissCookies(page);
      for (const id of ["faq-summary", "codex-summary", "codex-plan-summary", "api-endpoint-summary", "report-more", "legal-contents-summary"]) await openRows(page, id);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${locale}/${path}`).toBe(true);
    }
  });
}
