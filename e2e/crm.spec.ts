import {randomUUID,createHash,createCipheriv,randomBytes} from "node:crypto";
import {expect,test} from "@playwright/test";
import {businessBuyer,captureC27,dismissCookies} from "./new-look-c27-helpers";
import {signInBuyer} from "./helpers";

test("direct CRMs: one-use account-bound OAuth, dedupe, refresh lock, queue, disconnect",async({page,context,request,browser},info)=>{
 test.setTimeout(180000);
 const fake="http://localhost:12115";
 await request.post(fake+"/control",{data:{}});
 const {db,email,id}=await businessBuyer();
 await signInBuyer(context,email);
 await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:850});
 const dashboard="/dashboard/connections";
 await page.goto(dashboard);await dismissCookies(page);
 await expect(page.getByTestId("crm-row-hubspot")).toBeVisible();
 await captureC27(page,"crm-list");
 const start=async(service:string)=>{
  const response=await context.request.get("/api/connections/"+service+"/start",{maxRedirects:0});
  expect(response.status()).toBe(307);
  const auth=new URL(response.headers().location);
  const state=auth.searchParams.get("state")!;
  expect(state).toMatch(/^[a-zA-Z0-9_-]{43}$/);
  return state;
 };
 const callback=(service:string,state:string,more="")=>"/api/connections/"+service+"/callback?code=fixture&state="+state+more;
 const checkResult=async(path:string,result:string)=>{
  const res=await context.request.get(path,{maxRedirects:0});
  expect(res.headers().location).toContain("result="+result);
 };
 await checkResult("/api/connections/hubspot/callback?code=fixture","expired");
 const old=await start("hubspot");
 expect((await db.from("connection_oauth_states").update({expires_at:new Date(0).toISOString()}).eq("state_hash",createHash("sha256").update(old).digest("hex"))).error).toBeNull();
 await checkResult(callback("hubspot",old),"expired");
 const wrongAccount=await start("hubspot");
 const other=await businessBuyer();expect((await db.from("connection_oauth_states").update({account_id:other.id}).eq("state_hash",createHash("sha256").update(wrongAccount).digest("hex"))).error).toBeNull();
 await checkResult(callback("hubspot",wrongAccount),"expired");
 const state=await start("hubspot");const foreign=await browser.newContext({baseURL:"http://localhost:3000"});
 try{
  await signInBuyer(foreign,other.email);
  const cookies=await context.cookies();await foreign.addCookies(cookies.filter(c=>c.name==="crm_state_hubspot"));
  const rejected=await foreign.request.get(callback("hubspot",state),{maxRedirects:0});
  expect(rejected.headers().location).toContain("result=expired");
 }finally{await foreign.close();}
 await checkResult(callback("hubspot",state),"connected");
 await checkResult(callback("hubspot",state),"expired");
 const denied=await start("pipedrive");
 await checkResult("/api/connections/pipedrive/callback?error=user_denied&state="+denied,"denied");
 const tampered=await start("zoho");
 await checkResult(callback("zoho",tampered,"&accounts-server=https://evil.example"),"denied");
 for(const service of ["pipedrive","zoho"]){
  await page.goto(dashboard);await page.getByTestId("crm-row-"+service).click();await expect(page.getByTestId("crm-sheet")).toBeVisible();await captureC27(page,"crm-consent-"+service);
  const state=await start(service);
  await page.goto(callback(service,state,service==="zoho"?"&accounts-server=https://accounts.zoho.eu&location=eu":""));
  await expect(page.getByTestId("crm-test")).toBeVisible();await captureC27(page,"crm-connected-"+service);
 }
 await page.goto(dashboard);await page.getByTestId("crm-row-salesforce").click();await captureC27(page,"crm-consent-salesforce");
 await page.getByTestId("crm-salesforce-id").fill("00D000000000001");
 await page.getByTestId("crm-save").click();await expect(page.getByTestId("crm-test")).toBeVisible();
 await page.getByTestId("crm-test").click();await expect(page.getByTestId("crm-feedback")).toContainText("Salesforce does not confirm");
 await captureC27(page,"crm-test-salesforce");
 const {data:connections}=await db.from("connections").select("id,service,secret").eq("account_id",id);
 expect(connections).toHaveLength(4);for(const row of connections!)expect(row.secret).toMatch(/^v1\./);
 const insert=async(name:string)=>{
  const {data,error}=await db.from("page_requests").insert({account_id:id,page_name:"Garden",code_name:"Garden",name,contact:"guest@example.com",contact_kind:"email",message:"A message",lang:"en",stamp:randomUUID()}).select("id").single();
  expect(error).toBeNull();return data!.id;
 };
 const requests=await Promise.all([insert("First"),insert("Second")]);
 const cron=()=>request.get("/api/cron/edge-sync?job=retry",{headers:{authorization:"Bearer "+process.env.CRON_SECRET}});
 // Two expired-access deliveries for each connection at once; only one refresh per service.
 await Promise.all([cron(),cron()]);
 await expect.poll(async()=> (await db.from("page_connection_deliveries").select("status").in("request_id",requests)).data?.filter(d=>d.status==="sent").length,{timeout:30000}).toBe(8);
 const stateAfter=await (await request.get(fake+"/state")).json();
 expect(stateAfter.records).toHaveLength(3);expect(stateAfter.notes).toHaveLength(6);expect(stateAfter.refreshes).toHaveLength(3);
 expect(stateAfter.forms).toHaveLength(3);
 await page.goto("/dashboard/requests/"+requests[0]);await expect(page.getByTestId("delivery-salesforce")).toContainText("Handed over");await captureC27(page,"crm-delivered");
 // Provider error body deliberately echoes the email URL; only our reason is stored.
 await request.post(fake+"/control",{data:{searchFailure:true}});
 const failure=await insert("Error");await cron();
 const pipedrive=connections!.find(c=>c.service==="pipedrive")!;
 await expect.poll(async()=> (await db.from("page_connection_deliveries").select("error").eq("request_id",failure).eq("connection_id",pipedrive.id).single()).data?.error).toBe("delivery");
 const {data:stored}=await db.from("connections").select("last_error").eq("id",pipedrive.id).single();expect(stored?.last_error).toBe("delivery");
 // Expire exactly the HubSpot fixture grant, then force invalid_grant. The
 // second claim must not refresh or send again once the connection is broken.
 const hub=connections!.find(c=>c.service==="hubspot")!;
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",Buffer.alloc(32,42),iv);
 cipher.setAAD(Buffer.from(hub.id));
 const token=Buffer.concat([cipher.update(JSON.stringify({access:"access-token",refresh:"refresh-token",expires:0,api:"https://api.hubapi.com"}),"utf8"),cipher.final()]);
 const encrypted=["v1",iv.toString("base64url"),token.toString("base64url"),cipher.getAuthTag().toString("base64url")].join(".");
 expect((await db.from("connections").update({secret:encrypted,last_notice_at:null}).eq("id",hub.id)).error).toBeNull();
 await request.post(fake+"/control",{data:{invalid:true}});
 await Promise.all([insert("Invalid one"),insert("Invalid two")]);await Promise.all([cron(),cron()]);
 await expect.poll(async()=> (await db.from("connections").select("status,last_error").eq("id",hub.id).single()).data).toEqual({status:"broken",last_error:"authorization"});
 await expect.poll(async()=> (await request.get("http://localhost:12111/__emails/latest?to="+encodeURIComponent(email)+"&kind=connection-failed")).status()).toBe(200);
 expect((await (await request.get(fake+"/state")).json()).refreshes.filter((h:string)=>h.includes("hubapi"))).toHaveLength(1);
 await page.goto(dashboard);await page.getByTestId("crm-row-hubspot").click();await captureC27(page,"crm-broken");
 await page.goto(dashboard);await page.getByTestId("crm-row-pipedrive").click();await page.getByTestId("crm-disconnect").click();await captureC27(page,"crm-disconnect");
 await page.getByTestId("crm-confirm-disconnect").click();
 await expect.poll(async()=> (await db.from("connections").select("id").eq("id",pipedrive.id)).data?.length).toBe(0);
 expect((await (await request.get(fake+"/state")).json()).revocations).toContain("oauth.pipedrive.com");
 for(const lang of ["en","de","uk"]){
  await page.setViewportSize({width:320,height:800});
  await page.goto((lang==="en"?"":"/"+lang)+dashboard);
  await expect(page.getByTestId("crm-row-hubspot")).toBeVisible();
  await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
  const dimensions=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth}));
  await info.attach("crm-list-320-"+lang,{body:await page.screenshot({fullPage:true,animations:"disabled"}),contentType:"image/png"});
  expect(dimensions.scrollWidth<=dimensions.innerWidth,`${info.project.name}/${lang}: ${dimensions.scrollWidth} > ${dimensions.innerWidth}`).toBe(true);
 }
});
