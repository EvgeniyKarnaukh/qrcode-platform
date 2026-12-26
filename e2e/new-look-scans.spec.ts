import { expect,test } from "@playwright/test";
import { businessBuyer,captureC27,dismissCookies } from "./new-look-c27-helpers";
import { signInBuyer,openSheet,closeDialog,scan } from "./helpers";

test("Scans: breakdown, comparisons, menus and safe counting changes",async ({page,context,request},info)=>{
  test.setTimeout(180_000);
  const {db,email,id}=await businessBuyer();
  const slug=`s${id.replaceAll("-","").slice(0,9)}`, destination="https://example.com/scans";
  const code=await db.from("codes").insert({owner_id:id,name:"A".repeat(60),slug,destination,status:"active",paid_at:new Date().toISOString()}).select("id").single();
  expect(code.error).toBeNull();
  const cid=code.data!.id;
  const day=(offset:number)=>new Date(Date.now()-offset*86400000).toISOString().slice(0,10);
  const countries=["IE","GB","FR","DE","ES","PT","IT","PL","UA"];
  const insert=await db.from("scan_daily").insert(countries.map(country=>({code_id:cid,day:day(0),country,device:"mobile",os:"ios",scans:10})));
  expect(insert.error).toBeNull();
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:800});
  const route=`/dashboard/scans/${cid}?days=7`;
  await page.goto(route);
  await expect(page.getByTestId("scans-total")).toHaveAttribute("data-total","90");
  await dismissCookies(page);
  await expect(page.getByTestId("scans-comparison")).toContainText("none in");
  await expect(page.getByTestId("scans-share")).toHaveCount(8);
  const counts=await page.getByTestId("scans-share").evaluateAll(els=>els.map(el=>Number(el.getAttribute("data-count"))));
  expect(counts.reduce((a,b)=>a+b,0)).toBe(90);
  await captureC27(page,"scans-country");
  await page.getByTestId("scans-cut-device").click();
  await expect(page.getByTestId("scans-share")).toHaveCount(1);
  await captureC27(page,"scans-device");
  await page.getByTestId("scans-cut-os").click();
  await captureC27(page,"scans-system");
  const menu=()=>openSheet(page.getByTestId("scans-menu"),page.getByTestId("scans-menu-panel"));
  await menu(); await captureC27(page,"scans-menu");
  await page.getByTestId("scans-per-day").click();
  await captureC27(page,"scans-days"); await closeDialog(page,"scans-days-sheet");
  await menu(); await page.getByTestId("scans-how").click();
  await captureC27(page,"scans-privacy"); await closeDialog(page,"scans-privacy-sheet");
  await menu(); await page.getByTestId("scans-digest").click();
  await expect(page.getByTestId("scans-status")).toContainText("off");
  await menu(); await page.getByTestId("toggle-counting").click();
  await expect(page.getByTestId("stop-counting-keep")).toBeFocused();
  await captureC27(page,"scans-stop");
  await page.getByTestId("stop-counting-keep").click();
  expect((await db.from("codes").select("analytics_enabled").eq("id",cid).single()).data?.analytics_enabled).toBe(true);
  await menu(); await page.getByTestId("toggle-counting").click(); await page.getByTestId("stop-counting-yes").click();
  await expect(page.getByTestId("scans-status")).toContainText("off");
  expect(await scan(request,`/qr/${slug}`)).toEqual({status:302,location:destination});
  await menu(); await page.getByTestId("toggle-counting").click();
  await expect(page.getByTestId("scans-status")).toContainText("on");
  // Exact and rounded comparison variants, including a non-zero difference rounding to 0.
  for(const [previous,expected] of [[45,"100% more"],[180,"50% fewer"],[90,"as many as"]] as const){
    expect((await db.from("scan_daily").upsert({code_id:cid,day:day(8),country:"IE",device:"mobile",os:"ios",scans:previous},{onConflict:"code_id,day,country,device,os"})).error).toBeNull();
    await page.goto(route); await expect(page.getByTestId("scans-comparison")).toContainText(expected);
  }
  expect((await db.from("scan_daily").update({scans:1_000_000}).eq("code_id",cid).eq("day",day(0)).eq("country","IE")).error).toBeNull();
  expect((await db.from("scan_daily").update({scans:1_000_081}).eq("code_id",cid).eq("day",day(8))).error).toBeNull();
  await page.goto(route); await expect(page.getByTestId("scans-comparison")).toHaveText("scans");
  for(const lang of ["en","de","uk"]){
    await page.setViewportSize({width:360,height:800});
    await page.goto(`${lang==="en"?"":"/"+lang}${route}`);
    await expect(page.getByTestId("scans-total")).toHaveAttribute("data-total","1000080");
    await captureC27(page,`scans-${lang}-large`);
  }
  expect((await db.from("scan_daily").delete().eq("code_id",cid)).error).toBeNull();
  await page.goto(route);
  await expect(page.getByTestId("scans-total")).toHaveAttribute("data-total","0");
  await expect(page.getByTestId("scans-share")).toHaveCount(0);
  await captureC27(page,"scans-empty");
  await page.getByTestId("account-back").click();
  await expect(page.getByTestId(`code-details-${cid}`)).toBeVisible();
});
