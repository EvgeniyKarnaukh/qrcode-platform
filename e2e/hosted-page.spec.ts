import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { localDb, uniqueEmail } from "./helpers";

test("page scans keep working in every state and language without tracking", async ({ browser, page, request }, info) => {
  test.slow();
  const db = localDb();
  const user = await db.auth.admin.createUser({ email: uniqueEmail("page-"+info.project.name), email_confirm: true });
  expect(user.error).toBeNull();
  const ownerId = user.data.user!.id;
  const stamp = Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const allDays = { mon:[{from:"08:00",to:"17:00"}],tue:[{from:"08:00",to:"17:00"}],wed:[{from:"08:00",to:"17:00"}],thu:[{from:"08:00",to:"17:00"}],fri:[{from:"08:00",to:"17:00"}],sat:[{from:"09:00",to:"16:00"}],sun:[{from:"09:00",to:"16:00"}] };
  const cafe = {v:1,cover:{kind:"art",id:"cafe"},color:"terracotta",logo:{kind:"letter"},name:"Harbour Café",
    text:"Breakfast, fresh bread and good coffee by the water in Cobh.",button:{label:"See the menu",url:"https://example.com/menu"},
    phone:"+353 21 555 1234",address:"Cobh, Ireland",hours:{timeZone:"Europe/Dublin",days:allDays},
    note:"Today we bake sourdough and cinnamon buns. When they are gone, they are gone.",show:{contact:true,hours:true,form:false,booking:false}};
  const garden = {v:1,cover:{kind:"art",id:"garden"},color:"green",name:"Fern & Field",text:"Garden care and planting in Cork. Tell us what you need, we reply the same day.",
    phone:"+353 21 555 1234",email:"garden@example.com",show:{contact:true,hours:true,form:true,booking:true}};
  const codes: {id:string;slug:string;name:string}[]=[];
  for(const [name,content] of [["Harbour Café",cafe],["Fern & Field",garden],["Only a name",{}],["Missing row",null]] as const) {
    const slug="page-"+codes.length+"-"+stamp;
    const created=await db.from("codes").insert({owner_id:ownerId,slug,name,content_type:"page",destination:"https://example.com/retained",status:"active",paid_at:new Date().toISOString()}).select("id").single();
    expect(created.error).toBeNull();
    codes.push({id:created.data!.id,slug,name});
    if(content!==null) expect((await db.from("code_pages").insert({code_id:created.data!.id,content,updated_by:ownerId})).error).toBeNull();
  }
  for(const code of codes) {
    const r=await request.get("/qr/"+code.slug,{headers:{"Accept-Language":"en"}});
    expect(r.status()).toBe(200);
    expect(r.headers()["cache-control"]).toBe("no-store");
    expect(r.headers()["x-robots-tag"]).toBe("noindex");
    expect(r.headers()["content-security-policy"]).toContain("script-src 'none'");
    expect(r.headers()["set-cookie"]).toBeUndefined();
    const html=await r.text();
    expect(html).toContain("Report this page");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("example.com/retained");
    expect(html).toContain('data-art="'+(code===codes[0]?"cafe":code===codes[1]?"garden":"plain")+'"');
    for (const width of [360,393,1280]) {
      await page.setViewportSize({width,height:900});
      await page.goto("/qr/"+code.slug);
      await expect(page.getByTestId("page-name")).toHaveText(code.name);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await info.attach(code.slug+"-"+width,{body:await page.screenshot({fullPage:true}),contentType:"image/png"});
    }
    const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
    expect(axe.violations).toEqual([]);
  }
  const scanPath = "/qr/" + codes[0].slug;
  for (const [lang, locale, header, word] of [
    ["en", "en-US", "en-US,en;q=0.9", "Report this page"],
    ["de", "de-DE", "de-DE,de;q=0.9,en;q=0.8", "Diese Seite melden"],
    ["uk", "uk-UA", "uk-UA,uk;q=0.9,en;q=0.8", "Поскаржитися на сторінку"],
  ] as const) {
    // Independently verify the production route with a real Accept-Language header.
    const result = await request.get(scanPath, { headers: { "Accept-Language": header } });
    expect(result.status()).toBe(200);
    expect(result.headers()["cache-control"]).toBe("no-store");
    const html = await result.text();
    expect(html).toContain(`<html lang="${lang}">`);
    expect(html).toContain(word);

    // Chromium's locale emulation overrides page.setExtraHTTPHeaders for Accept-Language.
    // A fresh context with the phone's locale inherits the desktop/mobile project settings.
    const context = await browser.newContext({ locale, viewport: { width: 320, height: 800 } });
    try {
      const localized = await context.newPage();
      const response = await localized.goto(scanPath);
      expect(response?.status()).toBe(200);
      expect((await response?.request().headerValue("accept-language"))?.toLowerCase()).toMatch(new RegExp(`^${lang}(?:[-,;]|$)`));
      await expect(localized.getByTestId("hosted-page")).toContainText(word);
      expect(await localized.evaluate(() => document.documentElement.lang)).toBe(lang);
      expect(await localized.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await context.close();
    }
  }
  const code=codes[0];
  const host="go."+stamp+".example.com";
  expect((await db.from("custom_domains").insert({account_id:ownerId,hostname:host,token:stamp.padEnd(16,"a").slice(0,16),status:"active"})).error).toBeNull();
  expect((await db.from("codes").update({link_host:host}).eq("id",code.id)).error).toBeNull();
  expect((await request.get("/qr/"+code.slug,{headers:{"x-ltqr-link-host":host}})).status()).toBe(200);
  expect((await db.from("codes").update({status:"blocked"}).eq("id",code.id)).error).toBeNull();
  expect((await request.get("/qr/"+code.slug)).status()).toBe(410);
  expect((await db.from("codes").update({status:"archived"}).eq("id",code.id)).error).toBeNull();
  expect((await db.auth.admin.deleteUser(ownerId)).error).toBeNull();
  const orphan=await request.get("/qr/"+code.slug);
  expect(orphan.status()).toBe(200);
  expect(await orphan.text()).toContain("Harbour Café");
});
