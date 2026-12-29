import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { buyCode, localDb, signInBuyer, uniqueEmail, openSubscriptionSheet } from "./helpers";
import { captureC27 } from "./new-look-c27-helpers";
import { serializeConsent } from "../modules/consent";

async function fakeGoogle(page: Page) {
  const requests: string[] = [];
  await page.context().route(/https:\/\/[^/]*(?:googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com)\//, async route => {
    requests.push(route.request().url());
    await route.fulfill({ contentType: "application/javascript", body: readFileSync("e2e/fake-google.mjs", "utf8") });
  });
  return requests;
}
async function commands(page: Page) {
  return page.evaluate(() => (window.dataLayer ?? []).map(entry => Array.from(entry as ArrayLike<unknown>))) as Promise<unknown[][]>;
}
async function destinations(page: Page, name: string) {
  const cmd = await commands(page);
  return cmd.filter(c => c[0] === "event" && c[1] === name).map(c => (c[2] as { send_to: string }).send_to);
}
async function settings(page: Page) {
  const desktop = page.getByTestId("cookie-banner-settings-desktop");
  const mobile = page.getByTestId("cookie-banner-settings-mobile");
  if (await desktop.isVisible()) await desktop.click();
  else if (await mobile.isVisible()) await mobile.click();
  else await page.getByTestId("cookie-settings").filter({ visible: true }).click();
  await expect(page.getByTestId("cookie-dialog")).toBeVisible();
}
async function nav(page: Page, name: string) {
  // Cache Components keep the previous route's DOM hidden in an Activity.
  const toggle = page.getByTestId("public-menu-toggle").filter({ visible: true });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByTestId("public-menu-" + name).filter({ visible: true }).click();
}
test("consent v2, explicit destinations, three page views, private paths and revocation", async ({ page, context }, info) => {
  const requests = await fakeGoogle(page);
  await page.setViewportSize({width:info.project.name === "mobile" ? 360 : 1280,height:800});
  await context.addCookies([{ name:"ltqr_consent", value:encodeURIComponent(JSON.stringify({version:1,analytics:true,advertising:true})), url:"http://localhost:3000" }]);
  await page.goto("/?utm_source=facebook&utm_medium=social&utm_campaign=launch");
  await expect(page.getByTestId("cookie-banner")).toBeVisible();
  expect(requests).toEqual([]);
  expect((await context.cookies()).find(c=>c.name === "ltqr_source")).toBeUndefined();
  await captureC27(page,"measurement-question");
  await page.getByTestId("cookie-reject").click();
  await page.reload();
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  expect(requests).toEqual([]);
  await settings(page); await captureC27(page,"measurement-settings");
  await page.getByTestId("cookie-analytics").check();
  await page.getByTestId("cookie-save-settings").click();
  await expect.poll(() => destinations(page,"page_view")).toEqual(["G-E2ETEST"]);
  await expect.poll(() => requests.length).toBe(1);
  expect((await context.cookies()).some(c=>c.name==="ltqr_source")).toBe(true);
  await nav(page,"pricing");
  await expect.poll(() => destinations(page,"page_view")).toEqual(["G-E2ETEST","G-E2ETEST"]);
  await nav(page,"help");
  await expect.poll(() => destinations(page,"page_view")).toEqual(["G-E2ETEST","G-E2ETEST","G-E2ETEST"]);
  await nav(page,"codes");
  await expect(page).toHaveURL(/\/(login|dashboard)(\?|$)/);
  const privateEvents=await destinations(page,"page_view");
  expect(privateEvents.length).toBeLessThanOrEqual(3);
  const beforePrivate=requests.length;
  await page.goto("/login?email=private%40example.com");
  await expect(page.getByTestId("login-submit")).toBeVisible();
  expect(await destinations(page,"page_view")).toEqual([]);
  expect(requests.length).toBe(beforePrivate);
  await page.goto("/"); await settings(page);
  await page.getByTestId("cookie-advertising").check(); await page.getByTestId("cookie-save-settings").click();
  await nav(page,"pricing");
  await expect.poll(() => destinations(page,"page_view")).toContain("AW-123456789");
  await settings(page); await page.getByTestId("cookie-analytics").uncheck(); await page.getByTestId("cookie-advertising").uncheck();
  await page.getByTestId("cookie-save-settings").click();
  await expect.poll(async () => (await context.cookies()).filter(c=>c.name.startsWith("_ga")||c.name==="ltqr_source").length).toBe(0);
  await page.reload(); const count=requests.length;
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  expect(requests.length).toBe(count);
});

test("consented purchase source, no-consent and broken-cookie purchase, one answer, admin report and link", async ({ page, context }, info) => {
  test.setTimeout(180_000);
  await fakeGoogle(page);
  await page.setViewportSize({width:info.project.name === "mobile" ? 360 : 1280,height:800});
  const db = localDb();
  const campaign = "measurement-" + Date.now();
  await page.goto("/?utm_source=facebook&utm_medium=social&utm_campaign="+campaign);
  await settings(page); await page.getByTestId("cookie-analytics").check(); await page.getByTestId("cookie-save-settings").click();
  const email=uniqueEmail("source");
  await buyCode(page,"https://example.com/measurement",email);
  await expect(page.getByTestId("found-question")).toBeVisible();
  await expect.poll(() => destinations(page,"purchase")).toEqual(["G-E2ETEST"]);
  const purchase = (await commands(page)).find(c=>c[0]==="event"&&c[1]==="purchase")?.[2];
  expect(purchase).toMatchObject({currency:"EUR",value:29,items:[{item_id:"permanent_single"}],transaction_id:expect.stringMatching(/^[0-9a-f]{64}$/)});
  expect(JSON.stringify(await commands(page))).not.toContain("session_id");
  await captureC27(page,"found-before");
  await page.getByTestId("found-social").click();
  await expect(page.getByTestId("found-thanks")).toBeVisible();
  await captureC27(page,"found-after");
  await page.reload(); await expect(page.getByTestId("found-social")).toHaveCount(0);
  const order = async (buyer: string) => (await db.from("orders").select("id,source,found_by").eq("email",buyer).eq("status","paid").single()).data;
  await expect.poll(async()=> (await order(email))?.source?.first?.campaign).toBe(campaign);
  expect((await order(email))?.found_by).toBe("social");
  await context.clearCookies(); await page.goto("/");
  await page.getByTestId("cookie-reject").click();
  const denied=uniqueEmail("no-source");
  await buyCode(page,"https://example.com/denied",denied);
  await expect(page.getByTestId("found-question")).toBeVisible();
  expect((await order(denied))?.source).toBeNull();
  await context.addCookies([{name:"ltqr_consent",value:serializeConsent({analytics:true,advertising:false}),url:"http://localhost:3000"},{name:"ltqr_source",value:"broken",url:"http://localhost:3000"}]);
  // Reject malformed attribution on a direct server checkout even if the client repairs its cookie.
  const broken=uniqueEmail("broken-source");
  await page.goto("/create");
  await page.locator('input[name="destination"]').fill("https://example.com/broken");
  await page.locator('input[name="consent"]').check();
  await context.addCookies([{name:"ltqr_source",value:"broken",url:"http://localhost:3000"}]);
  await page.locator('form button[type="submit"]').click();
  await page.getByTestId("fake-email").fill(broken);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("code-ready")).toBeVisible();
  expect((await order(broken))?.source).toBeNull();

  await signInBuyer(context,email);
  await page.goto("/admin/sources");
  await expect(page.getByTestId("admin-main")).toHaveCount(0);
  const admin = await db.rpc("billing_user_id_by_email",{p_email:email});
  expect((await db.from("admin_members").insert({user_id:admin.data})).error).toBeNull();
  await page.goto("/admin/sources");
  await expect(page.getByTestId("admin-main")).toBeVisible();
  await expect(page.getByTestId(info.project.name === "mobile" ? "sources-table-mobile" : "sources-table-desktop")).toContainText(campaign);
  await expect(page.getByTestId("found-table")).toContainText("Social media");
  await expect(page.getByTestId(info.project.name === "mobile" ? "sources-table-mobile" : "sources-table-desktop")).toContainText("Not known (no permission)");
  await captureC27(page,"sources-report");
  await page.getByTestId("source-add-link").click();
  await captureC27(page,"sources-link-sheet");
  await page.getByTestId("source-name").fill("Flyer café Cobh "+campaign);
  await page.getByTestId("source-channel").selectOption("print");
  await page.getByTestId("source-create").click();
  await expect(page.getByTestId("source-share-link").filter({hasText:campaign})).toContainText("utm_source=print");
  await captureC27(page,"sources-share-link");
  for (const prefix of ["","/de","/uk"]) {
    await page.setViewportSize({width:320,height:800});
    await page.goto(prefix+"/admin/sources");
    await expect(page.getByTestId("admin-main")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  // SQL date and refund policy: same source only, unique campaign isolates this test.
  const first=(await order(email))!;
  const totals = async (since: string|null) => (await db.rpc("marketing_sources",{p_since:since,p_touch:"first"})).data as {campaign:string;orders:number;euros:number;stopped:number}[];
  expect((await totals(null)).find(r=>r.campaign===campaign)).toMatchObject({orders:1,euros:2900,stopped:0});
  expect((await totals(new Date(Date.now()+86400000).toISOString())).find(r=>r.campaign===campaign)).toBeUndefined();
  expect((await db.from("orders").update({status:"refunded"}).eq("id",first.id)).error).toBeNull();
  expect((await totals(null)).find(r=>r.campaign===campaign)).toMatchObject({orders:1,euros:0,stopped:1});
  await db.from("orders").update({status:"paid"}).eq("id",first.id);
});

test("plan checkout keeps source without putting it into Stripe metadata", async ({ page, request }) => {
  await fakeGoogle(page);
  const db=localDb(), email=uniqueEmail("plan-source");
  await page.goto("/pricing?utm_source=partner&utm_medium=referral&utm_campaign=plan-source");
  await settings(page); await page.getByTestId("cookie-analytics").check(); await page.getByTestId("cookie-save-settings").click();
  await openSubscriptionSheet(page,"business");
  await page.getByTestId("subscription-consent-business").check();
  await page.getByTestId("subscribe-business").click();
  await expect(page.getByTestId("fake-email")).toBeVisible();
  const id=new URL(page.url()).pathname.split("/").pop()!;
  const session=await (await request.get("http://localhost:12111/__sessions/by-id?id="+id)).json();
  expect(session.metadata).not.toHaveProperty("source");
  await page.getByTestId("fake-email").fill(email); await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("subscription-ready")).toBeVisible();
  await expect(page.getByTestId("found-question")).toBeVisible();
  await page.getByTestId("found-friend").click();
  await expect(page.getByTestId("found-thanks")).toBeVisible();
  const user=await db.rpc("billing_user_id_by_email",{p_email:email});
  await expect.poll(async()=> (await db.from("subscriptions").select("source,found_by").eq("user_id",user.data).single()).data?.source?.first?.source).toBe("partner");
});

test("pack attribution and voluntary answer", async ({ page }) => {
  await fakeGoogle(page);
  const db=localDb(), email=uniqueEmail("pack-source");
  await page.goto("/packs?utm_source=print&utm_medium=offline&utm_campaign=flyer");
  await settings(page); await page.getByTestId("cookie-analytics").check(); await page.getByTestId("cookie-save-settings").click();
  await page.getByTestId("pack-option-pack_10").check();
  await page.getByTestId("pack-consent-pack_10").check();
  await page.getByTestId("pack-checkout-pack_10").click();
  await page.getByTestId("fake-email").fill(email); await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("pack-ready")).toBeVisible();
  await page.getByTestId("found-print").click();
  await expect(page.getByTestId("found-thanks")).toBeVisible();
  await expect.poll(async()=> (await db.from("orders").select("source,found_by").eq("email",email).single()).data).toMatchObject({source:{first:{source:"print"}},found_by:"print"});
});
