import { expect, test } from "@playwright/test";
import { businessBuyer, chooseList, captureC27, dismissCookies } from "./new-look-c27-helpers";
import { closeDialog, localDb, openSheet, signInBuyer, uniqueEmail } from "./helpers";

test("Many codes: preview is free, check and create, report names stay local", async ({page,context},info) => {
  test.setTimeout(180_000);
  const {db,email,id} = await businessBuyer(24);
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:800});
  await page.goto("/dashboard/bulk");
  await expect(page.getByTestId("bulk-choose")).toBeVisible();
  await dismissCookies(page);
  await captureC27(page,"bulk-start");
  const paste = page.getByTestId("bulk-paste-sheet");
  await openSheet(page.getByTestId("bulk-paste"),paste);
  const list = page.getByTestId("bulk-list");
  await list.fill("Table 1,https://example.com/table\nBad,http://example.com");
  await page.getByTestId("bulk-paste-next").click();
  await expect(page.getByTestId("bulk-error")).toContainText("2");
  await expect(list).toHaveValue("Table 1,https://example.com/table\nBad,http://example.com");
  await captureC27(page,"bulk-invalid-paste");
  const good = Array.from({length:6},(_,i)=>`Table ${i+1},https://example.com/${id}/table-${i+1}`).join("\n");
  await list.fill(good);
  await captureC27(page,"bulk-paste");
  await page.getByTestId("bulk-paste-next").click();
  const check = page.getByTestId("bulk-check");
  await expect(check).toHaveAttribute("data-count","6");
  // No code or credit is changed until the user actually chooses Make.
  expect((await db.from("codes").select("id",{count:"exact",head:true}).eq("owner_id",id)).count).toBe(0);
  expect((await db.rpc("billing_credit_balance",{p_user:id})).data).toBe(24);
  expect((await db.from("link_checks").select("id",{count:"exact",head:true}).eq("url",`https://example.com/${id}/table-1`)).count).toBe(0);
  await captureC27(page,"bulk-check");
  await page.getByTestId("bulk-other-list").click();
  await openSheet(page.getByTestId("bulk-paste"),paste);
  await expect(list).toHaveValue(good);
  await closeDialog(page,"bulk-paste-sheet");
  await chooseList(page,good);
  await expect(check).toHaveAttribute("data-count","6");
  await page.getByTestId("bulk-other-list").click();
  await chooseList(page,good);
  await expect(check).toHaveAttribute("data-count","6");
  // The redirect of a success must never show up as an error, not even for a moment.
  await page.evaluate(() => {
    const seen = window as unknown as { bulkErrors: number };
    seen.bulkErrors = 0;
    new MutationObserver(() => { if (document.querySelector('[data-testid="bulk-error"]')) seen.bulkErrors++; }).observe(document.body, { childList: true, subtree: true });
  });
  // A second synchronous click cannot submit another batch.
  await page.getByTestId("bulk-make").evaluate(el=>{(el as HTMLButtonElement).click();(el as HTMLButtonElement).click();});
  await expect(page.getByTestId("bulk-ready")).toHaveAttribute("data-count","6",{timeout:60_000});
  expect(await page.evaluate(() => (window as unknown as { bulkErrors: number }).bulkErrors)).toBe(0);
  expect((await db.from("codes").select("id",{count:"exact",head:true}).eq("owner_id",id)).count).toBe(6);
  expect((await db.rpc("billing_credit_balance",{p_user:id})).data).toBe(18);
  await captureC27(page,"bulk-done");
  await openSheet(page.getByTestId("bulk-add-names"),page.getByTestId("bulk-names-sheet"));
  await page.getByTestId("report-project").fill("Bus stops");
  await page.getByTestId("report-customer").fill("County Council");
  await captureC27(page,"bulk-names");
  await page.getByTestId("bulk-names-done").click();
  const [request, download] = await Promise.all([
    page.waitForRequest(r=>r.url().includes("/dashboard/export?")), page.waitForEvent("download"),page.getByTestId("download-batch-report").click(),
  ]);
  const query = new URL(request.url()).searchParams;
  expect(query.get("project")).toBe("Bus stops"); expect(query.get("customer")).toBe("County Council"); expect(query.get("file")).toBe("report");
  expect(download.suggestedFilename()).toMatch(/\.pdf$/); expect(page.url()).not.toContain("project=");
  for(const lang of ["en","de","uk"]){
    await page.setViewportSize({width:360,height:800});
    await page.goto(`${lang==="en"?"":"/"+lang}/dashboard/bulk`);
    await expect(page.getByTestId("earlier-lists")).toBeVisible();
    await captureC27(page,`bulk-${lang}-earlier`);
  }
});


test("Many codes: no-credit owner sees the packs link, not an upload form", async ({page,context},info) => {
  const db=localDb(), email=uniqueEmail("c27-no-credits");
  expect((await db.auth.admin.createUser({email,email_confirm:true})).error).toBeNull();
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:800});
  await page.goto("/dashboard/bulk");
  await expect(page.getByTestId("bulk-buy-credits")).toHaveAttribute("href","/packs");
  await expect(page.getByTestId("bulk-create-form")).toHaveCount(0);
  await dismissCookies(page);
  await captureC27(page,"bulk-no-credits");
});

test("Many codes: a lost connection never says that no credits were taken", async ({page,context},info) => {
  const {db,email,id} = await businessBuyer(24);
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:800});
  await page.goto("/dashboard/bulk");
  await dismissCookies(page);
  await chooseList(page,"Table 1,https://example.com/1\nTable 2,https://example.com/2");
  await expect(page.getByTestId("bulk-check")).toHaveAttribute("data-count","2");
  // The server makes the codes, but its answer never arrives.
  await page.route("**/dashboard/bulk", async route => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fetch({ maxRedirects: 0 });
    await route.abort("connectionreset");
  });
  await page.getByTestId("bulk-make").click();
  await expect(page.getByTestId("bulk-error")).toContainText("Earlier lists");
  await expect(page.getByTestId("bulk-make")).toBeDisabled();
  await captureC27(page,"bulk-lost");
  await page.unroute("**/dashboard/bulk");
  await page.reload();
  await expect(page.getByTestId("bulk-earlier-row")).toHaveCount(1);
  expect((await db.rpc("billing_credit_balance",{p_user:id})).data).toBe(22);
});
