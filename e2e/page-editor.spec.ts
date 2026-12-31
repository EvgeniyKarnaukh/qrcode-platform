import {expect,test,type Locator,type Page,type TestInfo} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {localDb,signInBuyer,uniqueEmail,decodePng} from "./helpers";
import {dismissCookies} from "./new-look-c27-helpers";
import {parsePage,renderPage} from "../modules/pages";
import messages from "../messages/page/en";
import de from "@/messages/page-editor/de";
import nl from "@/messages/page-editor/nl";
import uk from "@/messages/page-editor/uk";
import tr from "@/messages/page-editor/tr";

// Playwright does not resolve the lazy locale imports like Next does.
const editorTranslations = {de,nl,uk,tr};

async function capture(page:Page,info:TestInfo,name:string){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await info.attach(name,{body:await page.screenshot({fullPage:true}),contentType:"image/png"});
}
async function captureSwitchLayout(page:Page,info:TestInfo,name:string){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await capture(page,info,name);
}
async function captureChoice(page:Page,info:TestInfo,name:string){
  await captureSwitchLayout(page,info,name);
  const a=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  expect(a.violations).toEqual([]);
}
/** A key press right after a page load can land before React hydrates the button; press again until the sheet opens. */
async function pressUntilOpen(trigger:Locator,sheet:Locator){
  await expect(async()=>{
    if(!(await sheet.isVisible()))await trigger.press("Enter");
    await expect(sheet).toBeVisible({timeout:500});
  }).toPass({timeout:15_000});
}
const saveButton=(page:Page)=>page.getByTestId(page.viewportSize()!.width>=860?"page-save-desktop":"page-save-mobile");
async function fillRow(page:Page,row:string,fields:Record<string,string>,info:TestInfo){
  await page.getByTestId("page-row-"+row).click();
  for(const [id,value] of Object.entries(fields))await page.getByTestId(id).fill(value);
  await capture(page,info,row);
  const a=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(a.violations).toEqual([]);
  await page.getByTestId("page-sheet-"+row).getByTestId("page-sheet-done").click();
}
test("buy page by card, keep canceled draft and print the same slug through both switches",async({page,context,request},info)=>{
  test.setTimeout(240_000);
  const db=localDb(),email=uniqueEmail("pagecard");
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:850});
  await page.goto("/create?kind=page");
  await dismissCookies(page);
  await expect(page.getByTestId("create-kind-page")).toContainText("Landing page");
  await expect(page.getByTestId("create-kind-page")).toContainText("A page we make for you. No website needed. Included with every permanent code.");
  await page.getByTestId("page-name-input").fill("Harbour Café");
  await page.getByTestId("page-text-input").fill("Fresh coffee");
  await page.getByTestId("page-art-cafe").check();
  await capture(page,info,"create-page");
  await page.getByTestId("create-consent").check();
  await page.getByTestId("create-checkout").click();
  await expect(page.getByTestId("fake-pay")).toBeVisible();
  const sessionId=new URL(page.url()).pathname.split("/").pop();
  const session=await (await request.get("http://localhost:12111/__sessions/by-id?id="+sessionId)).json();
  expect(session.amount_total).toBe(2900);
  expect(session.metadata.terms_version).toBeTruthy();
  expect(session.metadata.immediate_delivery_consent_at).toBeTruthy();
  const pending=await db.from("code_pages").select("content").eq("code_id",session.metadata.code_id).single();
  expect(pending.data?.content).toMatchObject({name:"Harbour Café",text:"Fresh coffee",cover:{kind:"art",id:"cafe"}});
  await page.goto(session.cancel_url);
  await expect(page.getByTestId("page-name-input")).toHaveValue("Harbour Café");
  await expect(page.getByTestId("page-art-cafe")).toBeChecked();
  await expect(page.getByTestId("create-consent")).not.toBeChecked();
  await page.getByTestId("create-consent").check();
  await page.getByTestId("create-checkout").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("code-ready")).toBeVisible();
  const slug=(await page.getByTestId("code-ready").getAttribute("data-slug"))!;
  const row=await db.from("codes").select("id,owner_id,style").eq("slug",slug).single();
  expect(row.error).toBeNull();
  const code=row.data!;
  await expect(page.getByTestId("fill-in-page")).toHaveAttribute("href",/next=/);
  await signInBuyer(context,email);
  const detail="/dashboard/codes/"+code.id;
  await page.goto(detail);
  const qrPicture=async()=>{
    const [download]=await Promise.all([page.waitForEvent("download"),page.getByTestId("download-png").click()]);
    const bytes:Buffer[]=[];for await(const chunk of await download.createReadStream())bytes.push(chunk as Buffer);
    return {text:await decodePng(page,Buffer.concat(bytes)),bytes:Buffer.concat(bytes)};
  };
  const original=await qrPicture();
  await page.getByTestId("edit-page").click();
  await expect(page.getByTestId("page-editor")).toBeVisible();
  await fillRow(page,"text",{"page-edit-name":"Updated café","page-edit-text":"New text"},info);
  await fillRow(page,"button",{"page-button-label":"Menu","page-button-url":"https://example.com/menu"},info);
  await fillRow(page,"contact",{"page-phone":"+353 1234567","page-email":"cafe@example.com","page-address":"Cobh, Ireland"},info);
  await fillRow(page,"note",{"page-note":"Fresh bread today"},info);
  await page.getByTestId("page-row-look").click();
  await page.getByTestId("page-color-green").click();
  await capture(page,info,"look");
  await page.getByTestId("page-sheet-look").getByTestId("page-sheet-done").click();
  await page.getByTestId("page-row-hours").click();
  await page.getByTestId("page-hours-mon").click();
  await page.getByTestId("page-hours-mon-0-from").fill("08:00");
  await capture(page,info,"hours");
  await page.getByTestId("page-sheet-hours").getByTestId("page-sheet-done").click();
  await saveButton(page).click();
  await expect(page.getByTestId("page-save-status")).toContainText("Saved.");
  const scanned=await request.get("/qr/"+slug,{headers:{"Accept-Language":"en"}});
  expect(await scanned.text()).toContain("Fresh bread today");
  const second=await context.newPage();
  await second.goto(detail+"/page");
  await expect(second.getByTestId("page-editor")).toBeVisible();
  for(const toggle of ["button","contact","hours"])await page.getByTestId("page-toggle-"+toggle).click();
  await saveButton(page).click();
  await expect(page.getByTestId("page-save-status")).toContainText("Saved.");
  expect(await (await request.get("/qr/"+slug)).text()).not.toContain("https://example.com/menu");
  await second.getByTestId("page-row-text").click();
  await second.getByTestId("page-edit-name").fill("Stale edit");
  await second.getByTestId("page-sheet-text").getByTestId("page-sheet-done").click();
  await saveButton(second).click();
  await expect(second.getByTestId("page-save-error")).toContainText("Someone else");
  await second.close({runBeforeUnload:false});
  for(const toggle of ["button","contact","hours"])await page.getByTestId("page-toggle-"+toggle).click();
  await saveButton(page).click();
  await expect(page.getByTestId("page-save-status")).toContainText("Saved.");
  expect(await (await request.get("/qr/"+slug)).text()).toContain("https://example.com/menu");
  await capture(page,info,"saved");
  const content=(await db.from("code_pages").select("content").eq("code_id",code.id).single()).data!.content;
  expect(content.name).toBe("Updated café");
  const now=new Date();
  await page.clock.setFixedTime(now);
  await page.reload();
  if(page.viewportSize()!.width<860)await page.getByTestId("page-view").click();
  const preview=page.getByTestId("page-preview").filter({visible:true});
  const expected=renderPage({content:parsePage(content),messages,lang:"en",slug,now,origin:"http://localhost:3000",branded:true}).html;
  await expect(preview).toHaveAttribute("srcdoc",expected);
  const publicPage=await request.get("/qr/"+slug,{headers:{"Accept-Language":"en"}});
  expect(publicPage.ok()).toBe(true);
  expect(await publicPage.text()).toBe(expected);
  if(page.viewportSize()!.width<860)await page.getByTestId("page-sheet-preview").getByTestId("page-sheet-done").click();
  await page.goto(detail);
  const linkChoice=page.getByTestId("code-kind-link"),pageChoice=page.getByTestId("code-kind-page");
  const width=page.viewportSize()!.width;
  await expect(linkChoice).toContainText("No link yet");
  await expect(pageChoice).toHaveAttribute("aria-pressed","true");
  await expect(pageChoice).toContainText("Opens now");
  await pageChoice.click();
  await expect(page.getByTestId("code-switch-page-sheet")).toHaveCount(0);
  await page.getByTestId("code-menu").click();
  await expect(page.getByTestId("code-menu-panel")).toBeVisible();
  await expect(page.getByTestId("switch-to-link")).toHaveCount(0);
  await page.keyboard.press("Escape");

  // A page bought as a page has no previous destination. Nothing changes until the link is saved.
  await linkChoice.click();
  await expect(page.getByTestId("code-switch-link-sheet")).toBeVisible();
  await page.getByTestId("confirm-switch-link").click();
  await expect(page.getByTestId("code-destination")).toHaveValue("");
  await expect(page.getByTestId("save-status")).toContainText("No link yet");
  await page.getByTestId("close-edit").click();
  await expect(linkChoice).toBeFocused();
  expect((await request.get("/qr/"+slug,{maxRedirects:0})).status()).toBe(200);
  const retained="https://example.com/retained/"+"a".repeat(150);
  await linkChoice.click();
  await page.getByTestId("confirm-switch-link").click();
  await page.getByTestId("code-destination").fill(retained);
  await page.getByTestId("save-code").click();
  await expect(page.getByTestId("code-page-status")).toContainText("Saved");
  await expect(linkChoice).toHaveAttribute("aria-pressed","true");
  await expect(linkChoice).toContainText("Opens now");
  await expect(linkChoice).toContainText(retained);
  await expect(pageChoice).toHaveAttribute("aria-pressed","false");
  expect((await request.get("/qr/"+slug,{maxRedirects:0})).headers().location).toBe(retained);
  await captureChoice(page,info,`${width}-link-chosen`);
  await linkChoice.click();
  await expect(page.getByTestId("code-switch-link-sheet")).toHaveCount(0);
  await page.getByTestId("edit-code").click();
  await expect(page.getByTestId("switch-to-page")).toHaveCount(0);
  await page.getByTestId("close-edit").click();

  // Test both states and long link wrapping in the four requested translations.
  for(const lang of ["de","nl","uk","tr"] as const){
    const t=editorTranslations[lang];
    await page.goto("/"+lang+detail);
    await expect(linkChoice).toContainText(t.choose.link);
    await expect(linkChoice).toContainText(t.choose.now);
    await expect(pageChoice).toContainText(t.choose.page);
    await captureSwitchLayout(page,info,`${width}-${lang}-link`);
  }
  await page.goto(detail);
  await pressUntilOpen(pageChoice,page.getByTestId("code-switch-page-sheet"));
  await expect(page.getByTestId("close-switch")).toBeFocused();
  await captureChoice(page,info,`${width}-switch-page-question`);
  await page.keyboard.press("Escape");
  await expect(pageChoice).toBeFocused();
  await expect(linkChoice).toHaveAttribute("aria-pressed","true");
  expect((await request.get("/qr/"+slug,{maxRedirects:0})).headers().location).toBe(retained);
  await pageChoice.click();
  await page.getByTestId("confirm-switch-page").click();
  await expect(page.getByTestId("page-editor")).toBeVisible();
  expect(await (await request.get("/qr/"+slug,{maxRedirects:0})).text()).toContain("Fresh bread today");
  await page.goto(detail);
  await expect(pageChoice).toHaveAttribute("aria-pressed","true");
  await expect(linkChoice).toContainText(retained);
  await captureChoice(page,info,`${width}-page-chosen`);
  for(const lang of ["de","nl","uk","tr"] as const){
    const t=editorTranslations[lang];
    await page.goto("/"+lang+detail);
    await expect(pageChoice).toContainText(t.choose.page);
    await expect(pageChoice).toContainText(t.choose.now);
    await expect(linkChoice).toContainText(t.choose.link);
    await captureSwitchLayout(page,info,`${width}-${lang}-page`);
  }
  await page.goto(detail);
  const restored=await qrPicture();
  expect(restored.text).toBe(original.text);
  expect(restored.bytes.equals(original.bytes)).toBe(true);
  await pressUntilOpen(linkChoice,page.getByTestId("code-switch-link-sheet"));
  await expect(page.getByTestId("close-switch")).toBeFocused();
  await expect(page.getByTestId("code-switch-link-sheet")).toContainText(retained);
  await captureChoice(page,info,`${width}-switch-link-question`);
  await page.getByTestId("close-switch").click();
  await expect(linkChoice).toBeFocused();
  await expect(pageChoice).toHaveAttribute("aria-pressed","true");
  expect(await (await request.get("/qr/"+slug,{maxRedirects:0})).text()).toContain("Fresh bread today");
  await linkChoice.click();
  await page.getByTestId("confirm-switch-link").click();
  await expect(linkChoice).toHaveAttribute("aria-pressed","true");
  await expect(page.getByTestId("code-edit-sheet")).toHaveCount(0);
  await expect(page.getByTestId("code-page-status")).toContainText("Saved");
  expect((await request.get("/qr/"+slug,{maxRedirects:0})).headers().location).toBe(retained);
  expect((await qrPicture()).text).toBe(original.text);
  expect((await db.from("codes").select("slug,style").eq("id",code.id).single()).data).toEqual({slug,style:code.style});
  expect((await db.from("code_pages").select("content").eq("code_id",code.id).single()).data!.content).toEqual(content);
  // Archived codes keep both choices and can still be switched.
  expect((await db.from("codes").update({status:"archived"}).eq("id",code.id)).error).toBeNull();
  await page.goto(detail);
  await expect(page.getByTestId("code-details-"+code.id)).toHaveAttribute("data-status","archived");
  await expect(linkChoice).toHaveAttribute("aria-pressed","true");
  // Failed validation must not switch the code; the existing edit form shows the error.
  await pageChoice.click();
  await page.getByTestId("confirm-switch-page").click();
  await expect(page.getByTestId("page-editor")).toBeVisible();
  expect((await db.from("codes").update({destination:"http://example.com/unsafe"}).eq("id",code.id)).error).toBeNull();
  await page.goto(detail);
  await linkChoice.click();
  await page.getByTestId("confirm-switch-link").click();
  await expect(page.getByTestId("code-destination")).toHaveValue("http://example.com/unsafe");
  await expect(page.getByTestId("save-status")).not.toBeEmpty();
  await page.getByTestId("close-edit").click();
  await expect(pageChoice).toHaveAttribute("aria-pressed","true");
  expect(await (await request.get("/qr/"+slug,{maxRedirects:0})).text()).toContain("Fresh bread today");

  // A hosted Wi-Fi code and stopped codes retain the old Opens row.
  const wifi=await db.from("codes").insert({owner_id:code.owner_id,slug:"w"+code.id.replaceAll("-","").slice(0,8),
    name:"Wi-Fi",destination:"WIFI:T:WPA;S:Cafe;P:password;;",content_type:"wifi",status:"active",paid_at:new Date().toISOString()}).select("id").single();
  expect(wifi.error).toBeNull();
  await page.goto("/dashboard/codes/"+wifi.data!.id);
  await expect(page.getByTestId("edit-code")).toBeVisible();
  await expect(page.getByTestId("code-kind-choice")).toHaveCount(0);
  await expect(page.getByTestId("code-details-"+wifi.data!.id)).toContainText("Opens");
  for(const status of ["blocked","refunded","disputed"]){
    expect((await db.from("codes").update({status}).eq("id",code.id)).error).toBeNull();
    await page.goto(detail);
    await expect(page.getByTestId("code-details-"+code.id)).toHaveAttribute("data-status",status);
    await expect(page.getByTestId("code-kind-choice")).toHaveCount(0);
  }
});

test("buy a page with credit; upload scrubbed images, handle R2 outage and preserve used files",async({page,context,request,browser},info)=>{
  test.setTimeout(180_000);
  const db=localDb(),email=uniqueEmail("pagecredit");
  const user=await db.auth.admin.createUser({email,email_confirm:true});
  const owner=user.data.user!.id;
  const order=await db.from("orders").insert({user_id:owner,sku:"pack_10",quantity:10,status:"paid"}).select("id").single();
  expect(order.error).toBeNull();
  expect((await db.from("credit_ledger").insert({user_id:owner,order_id:order.data!.id,reason:"pack_purchase",delta:10})).error).toBeNull();
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:850});
  await page.goto("/create?kind=page");
  await dismissCookies(page);
  await page.getByTestId("page-name-input").fill("Garden");
  await page.getByTestId("page-art-garden").check();
  await expect(page.getByTestId("create-consent")).toBeHidden();
  await page.getByTestId("create-use-credit").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const code=(await db.from("codes").select("id,slug").eq("owner_id",owner).single()).data!;
  expect(code).toBeTruthy();
  await page.goto("/dashboard/codes/"+code.id+"/page");
  await page.getByTestId("page-row-look").click();
  const upload=page.getByTestId("page-photo");
  await upload.setInputFiles({name:"bad.jpg",mimeType:"image/jpeg",buffer:Buffer.from("not a photo")});
  await expect(page.getByTestId("page-field-error")).toContainText("not a picture");
  const raw=Buffer.from(await page.evaluate(()=>{
    const canvas=document.createElement("canvas");canvas.width=640;canvas.height=480;
    const c=canvas.getContext("2d")!;c.fillStyle="#"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0");c.fillRect(0,0,640,480);
    return canvas.toDataURL("image/jpeg").split(",")[1];
  }),"base64");
  // APP1 EXIF, little-endian TIFF GPS IFD pointer to empty GPS IFD.
  const exif=Buffer.from("ffe1002845786966000049492a0008000000010025880400010000001a00000000000000000000000000","hex");
  const uploaded=page.waitForResponse(r=>r.url().includes("/api/pages/files?kind=cover")&&r.request().method()==="POST");
  await upload.setInputFiles({name:"gps.jpg",mimeType:"image/jpeg",buffer:Buffer.concat([raw.subarray(0,2),exif,raw.subarray(2)])});
  const result=await uploaded;
  expect(result.ok()).toBe(true);
  expect(await result.json()).toMatchObject({id:expect.stringMatching(/^[a-f0-9]{64}$/)});
  await expect.poll(async()=> (await db.from("page_images").select("id").eq("account_id",owner)).data?.length).toBe(1);
  await expect(page.getByTestId("page-sheet-done")).toBeEnabled();
  const file=(await db.from("page_images").select("id,bytes,r2_bucket").eq("account_id",owner).single()).data!;
  expect(file.bytes).toBeNull();expect(file.r2_bucket).toBe("e2e-files");
  const served=await request.get("/api/pages/files/"+file.id);
  expect(served.status()).toBe(200);
  expect(served.headers()["cache-control"]).toContain("immutable");
  const servedBytes=await served.body();
  expect(servedBytes.includes(Buffer.from("Exif"))).toBe(false);
  expect(servedBytes.includes(Buffer.from("ICCP"))).toBe(false);
  const crossOrigin=await page.request.post("/api/pages/files?kind=cover",{
    headers:{origin:"https://other.example"},data:servedBytes,
  });
  expect(crossOrigin.status()).toBe(403);
  await page.getByTestId("page-logo").setInputFiles({name:"logo.jpg",mimeType:"image/jpeg",buffer:raw});
  await expect.poll(async()=> (await db.from("page_images").select("id").eq("account_id",owner)).data?.length).toBe(2);
  await expect(page.getByTestId("page-sheet-done")).toBeEnabled();
  await page.getByTestId("page-sheet-look").getByTestId("page-sheet-done").click();
  await saveButton(page).click();
  await expect(page.getByTestId("page-save-status")).toContainText("Saved.");
  await request.get("http://localhost:12112/__down?on=1");
  try{
    expect((await request.get("/api/pages/files/"+file.id)).status()).toBe(404);
    const scanned=await request.get("/qr/"+code.slug);
    expect(scanned.status()).toBe(200);expect(await scanned.text()).toContain('data-art="garden"');
  }finally{await request.get("http://localhost:12112/__down?on=0");}
  expect((await db.from("page_images").update({used_at:new Date(0).toISOString()}).eq("id",file.id)).error).toBeNull();
  const job=await request.get("/api/cron/files",{headers:{authorization:`Bearer ${process.env.CRON_SECRET}`}});
  expect(job.ok()).toBe(true);
  expect((await request.get("/api/pages/files/"+file.id)).status()).toBe(200);
  expect((await db.from("subscriptions").insert({user_id:owner,plan:"business",period:"yearly",status:"active",stripe_customer_id:"cus_"+owner,stripe_subscription_id:"sub_"+owner,current_period_start:new Date().toISOString(),current_period_end:new Date(Date.now()+365*86400000).toISOString()})).error).toBeNull();
  const outsider=await browser.newContext({baseURL:"http://localhost:3000"});
  try{
    const other=uniqueEmail("pageother");
    const viewer=await db.auth.admin.createUser({email:other,email_confirm:true});
    await signInBuyer(outsider,other);
    const noAccess=await outsider.newPage();
    await noAccess.goto("/dashboard/codes/"+code.id+"/page");
    await expect(noAccess.getByTestId("code-not-found")).toBeVisible();
    expect((await db.from("team_members").insert({account_id:owner,user_id:viewer.data.user!.id,email:other,role:"viewer",accepted_at:new Date().toISOString()})).error).toBeNull();
    await noAccess.goto("/dashboard");
    await dismissCookies(noAccess);
    await noAccess.getByTestId("account-menu").click();
    await noAccess.getByTestId("account-switcher").selectOption(owner);
    await noAccess.getByTestId("switch-account").click();
    // The switch is a server action; navigating immediately can abort it before
    // the workspace cookie is set. Both requests below must use the viewer account.
    await expect(noAccess.getByTestId("account-menu-sheet")).toBeHidden();
    await expect.poll(async()=> (await outsider.cookies()).find(cookie=>cookie.name==="ltqr_account")?.value).toBe(owner);
    await noAccess.goto("/dashboard/codes/"+code.id+"/page");
    await expect(noAccess.getByTestId("code-not-found")).toBeVisible();
    await noAccess.goto("/dashboard/codes/"+code.id);
    await expect(noAccess.getByTestId("code-details-"+code.id)).toBeVisible();
    await expect(noAccess.getByTestId("code-kind-choice")).toHaveCount(0);
    await expect(noAccess.getByTestId("edit-page")).toHaveCount(0);
  }finally{await outsider.close();}
});

test("new page purchase at 320px in English, German and Ukrainian",async({page},info)=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  for(const lang of ["","de/","uk/"]){
    await page.goto("/"+lang+"create?kind=page");
    await dismissCookies(page);
    await page.getByTestId("page-name-input").fill("Garden");
    await capture(page,info,"create-"+(lang||"en")+"-320");
  }
});
