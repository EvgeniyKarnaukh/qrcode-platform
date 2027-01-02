import {expect,test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {businessBuyer,dismissCookies} from "./new-look-c27-helpers";
import {signInBuyer} from "./helpers";

test("five settings, save-only switching, Undo, expiry and plan gate",async({page,context,request},info)=>{
  test.setTimeout(240_000);
  const {db,id,email}=await businessBuyer(2);
  await signInBuyer(context,email);
  const width=info.project.name==="mobile"?360:1280;
  await page.setViewportSize({width,height:850});
  await page.goto("/create");await dismissCookies(page);
  const link="https://example.com/retained";
  await page.getByTestId("create-destination").fill(link);
  await page.getByTestId("create-use-credit").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const {data:code,error}=await db.from("codes").select("id,slug,style").eq("owner_id",id).single();
  expect(error).toBeNull();
  const detail="/dashboard/codes/"+code!.id,scan=()=>request.get("/qr/"+code!.slug,{maxRedirects:0});
  const tile=(p:string)=>page.getByTestId("code-kind-"+p);
  const capture=async(name:string)=>{
    await page.evaluate(()=>document.fonts.ready.then(()=>undefined));await expect(page).toHaveTitle(/\S/);
    await expect(page.locator("main h1:visible")).toHaveCount(1); // not the streamed "Loading" shell
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await info.attach(name,{body:await page.screenshot({fullPage:true}),contentType:"image/png"});
    expect((await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze()).violations).toEqual([]);
  };
  const save=()=>page.getByTestId(width===360?"page-save-mobile":"page-save-desktop").click();
  await page.goto(detail);
  await expect(tile("link")).toHaveAttribute("aria-pressed","true");await capture("link-live");
  for(const kind of ["form","book","news","pay"]){
    // A key pressed before the streamed page is hydrated is lost: press until the settings open.
    await expect(async()=>{
      if(!/purpose=/.test(page.url()))await tile(kind).press("Enter",{timeout:1_000});
      await expect(page.getByTestId("page-editor")).toBeVisible({timeout:1_500});
    }).toPass({timeout:15_000});
    expect((await scan()).headers().location).toBe(link);
    await page.getByTestId("purpose-title").fill("My "+kind);
    if(kind==="book")await page.getByTestId("page-book-url").fill("example.com/book");
    if(kind==="news"){
      await page.getByTestId("purpose-news-text").fill("New announcement");
      // A half-filled button names what is missing, beside the button, and nothing is saved.
      const why=page.locator("fieldset").getByTestId("page-save-error");
      await page.getByTestId("purpose-news-label").fill("Menu");
      await save();await expect(why).toContainText("https://");await expect(why).toBeInViewport();await expect(page.getByTestId("purpose-news-url")).toBeFocused();
      await page.getByTestId("purpose-news-label").fill("");await page.getByTestId("purpose-news-url").fill("example.com/menu");
      await save();await expect(why).toHaveText("Add the words on the button.");await expect(page.getByTestId("purpose-news-label")).toBeFocused();
      await expect(page.getByTestId("purpose-news-url")).toHaveValue("https://example.com/menu");
      expect((await scan()).headers().location).toBe(link);
      await page.getByTestId("purpose-news-label").fill("Menu");await page.getByTestId("purpose-news-url").fill("example.com/menu");
    }
    if(kind==="pay"){
      await page.getByTestId("purpose-amount").fill("€12");
      await page.getByTestId("purpose-payment-link").fill("https://buy.stripe.com.example.org/test");
      await save();await expect(page.getByTestId("page-save-error")).toBeVisible();
      expect((await scan()).headers().location).toBe(link);
      await page.getByTestId("purpose-payment-link").fill("https://buy.stripe.com/test_abc");
    }
    await capture(kind+"-draft");
    if(width===360){
      await page.getByTestId("page-view").click();await capture(kind+"-preview");
      await page.getByTestId("page-sheet-done").click();
    }
    await save();await expect(tile(kind)).toHaveAttribute("aria-pressed","true");
    expect(await (await scan()).text()).toContain("My "+kind);
    if(kind==="news")expect(await (await scan()).text()).toContain('href="https://example.com/menu"');
    await capture(kind+"-live");
    await page.getByTestId("purpose-undo").click();
    await expect(tile("link")).toHaveAttribute("aria-pressed","true");
    expect((await scan()).headers().location).toBe(link);
    await tile(kind).click();await expect(page.getByTestId("purpose-title")).toHaveValue("My "+kind);
    await page.goto(detail);
  }
  // Also exercise a page-to-page Undo, and returning from a link to the retained page.
  await tile("news").click();await save();await expect(tile("news")).toHaveAttribute("aria-pressed","true");
  await tile("pay").click();await save();await expect(tile("pay")).toHaveAttribute("aria-pressed","true");
  await page.getByTestId("purpose-undo").click();await expect(tile("news")).toHaveAttribute("aria-pressed","true");
  await tile("link").click();await capture("link-sheet");await page.getByTestId("save-code").click();
  await expect(tile("link")).toHaveAttribute("aria-pressed","true");await page.getByTestId("purpose-undo").click();
  await expect(tile("news")).toHaveAttribute("aria-pressed","true");
  const {data:record}=await db.from("code_pages").select("content").eq("code_id",code!.id).single();
  record!.content.purposes.news.until={date:"2000-01-01",timeZone:"Europe/Dublin"};
  expect((await db.from("code_pages").update({content:record!.content}).eq("code_id",code!.id)).error).toBeNull();
  await page.goto(detail);await expect(tile("link")).toHaveAttribute("aria-pressed","true");expect((await scan()).headers().location).toBe(link);
  await tile("news").click();await expect(page.getByTestId("purpose-until")).toHaveValue("2000-01-01");await page.goto(detail);
  expect((await db.from("subscriptions").update({status:"canceled",current_period_end:new Date(0).toISOString()}).eq("user_id",id)).error).toBeNull();
  await page.goto(detail);await tile("form").click();await expect(page.getByTestId("purpose-plan")).toBeVisible();await expect(page.getByTestId("page-editor")).toHaveCount(0);await capture("plan-gate-form");
  await page.goto(detail);await tile("book").click();await expect(page.getByTestId("purpose-plan")).toBeVisible();await expect(page.getByTestId("page-editor")).toHaveCount(0);await capture("plan-gate-book");
  await page.setViewportSize({width:320,height:850});
  for(const lang of ["de","nl","pl","uk","tr"]){await page.goto("/"+lang+detail);await expect(tile("pay")).toBeVisible();await capture(lang+"-320");}
  expect((await db.from("codes").select("slug,style").eq("id",code!.id).single()).data).toEqual({slug:code!.slug,style:code!.style});
});

test("every legacy page kind can be saved without losing visible content",async({page,context,request},info)=>{
  test.setTimeout(180_000);
  const {db,id,email}=await businessBuyer(1);
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:850});
  await page.goto("/create?kind=page");await dismissCookies(page);
  await page.getByTestId("page-name-input").fill("Legacy café");
  await page.getByTestId("create-use-credit").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const {data:code}=await db.from("codes").select("id,slug").eq("owner_id",id).single();
  expect(code).toBeTruthy();
  const {data:row}=await db.from("code_pages").select("content").eq("code_id",code!.id).single();
  const legacy={...row!.content,name:"Legacy café",text:"Shared description",note:"Shared note",phone:"+353 1234567",show:{button:true,contact:true,hours:true,form:false,booking:false}};
  delete legacy.purpose;delete legacy.purposes;
  for(const [name,hasButton,hasForm,hasBook] of [["plain",false,false,false],["button",true,false,false],["form",true,true,false],["book",true,false,true],["both",true,true,true]] as const){
    const content={...legacy,button:hasButton?{label:"Menu",url:"https://example.com/menu"}:null};
    expect((await db.from("code_pages").update({content}).eq("code_id",code!.id)).error).toBeNull();
    expect((await db.from("page_settings").upsert({code_id:code!.id,account_id:id,form:{enabled:hasForm,message:true,date:false,sendTo:email},booking:{enabled:hasBook,label:"Book now",url:"https://example.com/book"},payment:null})).error).toBeNull();
    const publicHtml=async()=>await (await request.get("/qr/"+code!.slug)).text();
    const before=await publicHtml();
    const expected=["Legacy café","Shared description","Shared note",...(hasButton?["https://example.com/menu"]:[]),...(hasForm?['data-testid="request-name"']:[]),...(hasBook?["https://example.com/book"]:[])];
    for(const text of expected)expect(before).toContain(text);
    await page.goto("/dashboard/codes/"+code!.id+"/page");
    await expect(page.getByTestId("purpose-title")).toHaveValue("");
    await page.getByTestId(info.project.name==="mobile"?"page-save-mobile":"page-save-desktop").click();
    await expect(page.getByTestId("code-kind-"+(hasBook?"book":hasForm?"form":"news"))).toHaveAttribute("aria-pressed","true");
    const after=await publicHtml();
    for(const text of expected)expect(after).toContain(text);
    expect(after.includes('data-testid="request-name"')).toBe(hasForm);
    expect(after.includes("https://example.com/book")).toBe(hasBook);
    expect(after.includes("https://example.com/menu")).toBe(hasButton);
    await info.attach("legacy-"+name,{body:await page.screenshot({fullPage:true}),contentType:"image/png"});
  }
});
