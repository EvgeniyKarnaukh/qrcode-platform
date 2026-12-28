import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { localDb, uniqueEmail } from "./helpers";

export async function captureC27(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // Next streams the <title> after the page body, so axe could run before it arrives. A page without a title still fails here.
  await expect(page).toHaveTitle(/\S/);
  expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze()).violations,name).toEqual([]);
  await test.info().attach(name,{body:await page.screenshot({fullPage:true,animations:"disabled"}),contentType:"image/png"});
}

export async function businessBuyer(credits = 24) {
  const db = localDb(), email = uniqueEmail("c27");
  const user = await db.auth.admin.createUser({email,email_confirm:true});
  expect(user.error).toBeNull();
  const id = user.data.user!.id;
  const sub = await db.from("subscriptions").insert({
    user_id:id, plan:"business", period:"yearly", status:"active",
    stripe_customer_id:`cus_${id}`,stripe_subscription_id:`sub_${id}`,
    current_period_start:new Date().toISOString(),current_period_end:new Date(Date.now()+365*86400000).toISOString(),
  }).select("id").single();
  expect(sub.error).toBeNull();
  const invoice = await db.from("subscription_invoices").insert({subscription_id:sub.data!.id,user_id:id,stripe_invoice_id:`in_${id}`,plan:"business",period:"yearly",codes_included:credits,currency:"eur",livemode:false}).select("id").single();
  expect(invoice.error).toBeNull();
  expect((await db.from("credit_ledger").insert({user_id:id,subscription_invoice_id:invoice.data!.id,reason:"subscription_included",delta:credits})).error).toBeNull();
  return { db,email,id };
}

export async function dismissCookies(page: Page) {
  const cookie = page.getByTestId("cookie-reject");
  if (await cookie.isVisible()) await cookie.click();
}

/** Chooses a file for the list. A file set before the page is interactive is lost, so this tries again. */
export async function chooseList(page: Page, content: string, name = "tables.csv") {
  const file = { name, mimeType: "text/csv", buffer: Buffer.from(content) };
  await expect(async () => {
    await page.getByTestId("bulk-file").setInputFiles(file, { timeout: 1_000 });
    await expect(page.getByTestId("bulk-check")).toBeVisible({ timeout: 5_000 });
  }).toPass({ timeout: 40_000 });
}
