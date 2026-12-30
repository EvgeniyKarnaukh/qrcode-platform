import {createHmac} from "node:crypto";
import {expect,test} from "@playwright/test";
import {businessBuyer,captureC27,dismissCookies} from "./new-look-c27-helpers";
import {openAccountMenu,signInBuyer} from "./helpers";

test("connections, signed jobs, private destinations, booking and overlapping claims",async({page,context,request,browser},info)=>{
 test.setTimeout(180000);
 // Both Playwright projects share this fake server. The preceding project
 // deliberately leaves it slow; reset before sending this project's test.
 const receiver="http://localhost:12114";
 expect((await request.post(receiver+"/control",{data:{statuses:[200],delay:0}})).ok()).toBe(true);
 const {db,email,id}=await businessBuyer();
 await signInBuyer(context,email);
 await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:850});
 await page.goto("/dashboard");await dismissCookies(page);
 if(info.project.name==="mobile"){
  await openAccountMenu(page);
  const menu=page.getByTestId("account-menu-sheet");
  await expect(menu.getByTestId("dashboard-connections-link")).toHaveCount(0);
  await menu.getByTestId("dashboard-requests-link").click();
  await page.getByTestId("dashboard-connections-link").click();
 }else await page.getByTestId("account-tab-connections").click();
 await expect(page).toHaveURL(/\/dashboard\/connections$/);
 await expect(page.getByTestId("connections")).toBeVisible();
 await captureC27(page,"connections");
 await page.getByTestId("connection-row-new").click();
 await page.getByTestId("connection-address").fill("https://127.0.0.1/");
 await page.getByTestId("connection-save").click();
 await expect(page.getByTestId("connection-feedback")).toBeVisible();
 await captureC27(page,"connection-refused");
 await page.getByTestId("connection-address").fill("https://hooks.connection-fixture.com/receive");
 await page.getByTestId("connection-save").click();
 await expect(page.getByTestId("connection-test")).toBeVisible();
 const {data:c}=await db.from("connections").select("id,secret").eq("account_id",id).single();
 expect(c?.secret).toMatch(/^v1\./);
 await expect(page.getByTestId("connection-secret")).toHaveCount(0);
 await page.getByTestId("connection-show-secret").click();
 const secret=await page.getByTestId("connection-secret").innerText();
 expect(secret).toMatch(/^whsec_/);
 await captureC27(page,"connection-secret");
 await page.getByTestId("connection-test").click();
 const feedback=page.getByTestId("connection-sheet").getByTestId("connection-feedback");
 await expect(feedback).toContainText("It arrived");
 await expect(feedback).toBeInViewport();
 await expect(page.getByTestId("connection-secret")).toHaveText(secret);
 await captureC27(page,"connection-tested");
 await page.goto("/create?kind=page");await dismissCookies(page);
 await page.getByTestId("page-name-input").fill("Garden");
 await page.getByTestId("create-use-credit").click();
 await expect(page).toHaveURL(/\/dashboard$/);
 const {data:code}=await db.from("codes").select("id,slug").eq("owner_id",id).single();
 const path="/qr/"+code!.slug,editor="/dashboard/codes/"+code!.id+"/page";
 await page.goto(editor);
 await page.getByTestId("page-row-form").click();
 await page.getByTestId("page-form-enabled").click();
 await page.getByTestId("page-sheet-done").click();
 await page.getByTestId("page-row-book").click();
 await page.getByTestId("page-book-url").fill("https://example.com/booking");
 await captureC27(page,"booking-settings");
 await page.getByTestId("page-sheet-done").click();
 await page.getByTestId("page-toggle-book").click();
 await page.getByTestId(info.project.name==="mobile"?"page-save-mobile":"page-save-desktop").click();
 await expect(page.getByTestId("page-save-status")).toContainText("Saved.");
 await page.goto(path);
 await expect(page.getByTestId("page-book-link")).toBeVisible();
 await captureC27(page,"booking-public");
 await request.post(receiver+"/control",{data:{statuses:[500,200],delay:0}});
 await page.getByTestId("request-name").fill("Guest");await page.getByTestId("request-contact").fill("guest@example.com");await page.waitForTimeout(2100);
 await page.getByTestId("request-send").click();
 await expect(page.getByTestId("request-success")).toBeVisible();
 const {data:r}=await db.from("page_requests").select("id").eq("account_id",id).single();
 const queue=()=>db.from("page_connection_deliveries").select("status,attempts,error").eq("request_id",r!.id).single();
 await expect.poll(async()=> (await queue()).data?.attempts).toBe(1);
 await expect.poll(async()=> (await queue()).data).toEqual({status:"waiting",attempts:1,error:"delivery"});
 expect((await db.from("page_connection_deliveries").update({next_at:new Date(0).toISOString()}).eq("request_id",r!.id)).error).toBeNull();
 const cron=()=>request.get("/api/cron/edge-sync?job=retry",{headers:{authorization:"Bearer "+process.env.CRON_SECRET}});
 await Promise.all([cron(),cron()]);
 await expect.poll(async()=> (await queue()).data).toEqual({status:"sent",attempts:2,error:null});
 const events=await (await request.get(receiver+"/events")).json();
 expect(events).toHaveLength(2);
 for(const e of events){
  expect(e.headers["idempotency-key"]).toBe(r!.id);
  const [,timestamp,mac]=/^t=(\d+),v1=(.+)$/.exec(e.headers["ltqr-signature"])!;
  expect(createHmac("sha256",secret).update(timestamp+"."+e.body).digest("hex")).toBe(mac);
  expect(JSON.parse(e.body).data.email).toBe("guest@example.com");
 }
 // A terminal failure must be visible after five tries, and the warning is rate-limited.
 await request.post(receiver+"/control",{data:{statuses:[410],delay:0}});
 const visitor=async(name:string)=>{
  await page.goto(path);await page.getByTestId("request-name").fill(name);await page.getByTestId("request-contact").fill("guest@example.com");await page.waitForTimeout(2100);
  await page.getByTestId("request-send").click();await expect(page.getByTestId("request-success")).toBeVisible();
  const {data}=await db.from("page_requests").select("id").eq("account_id",id).eq("name",name).single();return data!.id;
 };
 const bad=await visitor("Terminal");
 const failedQueue=()=>db.from("page_connection_deliveries").select("status,attempts,error").eq("request_id",bad).single();
 await expect.poll(async()=> (await failedQueue()).data?.error).toBe("delivery");
 for(let attempt=2;attempt<=5;attempt++){
  expect((await db.from("page_connection_deliveries").update({next_at:new Date(0).toISOString()}).eq("request_id",bad)).error).toBeNull();
  await cron();
  await expect.poll(async()=> (await failedQueue()).data?.attempts).toBe(attempt);
 }
 await expect.poll(async()=> (await failedQueue()).data?.status).toBe("failed");
 await expect.poll(async()=> (await request.get("http://localhost:12111/__emails/latest?to="+encodeURIComponent(email)+"&kind=connection-failed")).status()).toBe(200);
 await page.goto("/dashboard/requests/"+bad);await expect(page.getByTestId("request-resend")).toBeVisible();await captureC27(page,"delivery-failed");
 await request.post(receiver+"/control",{data:{statuses:[200],delay:9000}});
 await page.goto(path);await page.getByTestId("request-name").fill("Slow");await page.getByTestId("request-contact").fill("guest@example.com");await page.waitForTimeout(2100);
 const started=Date.now();await page.getByTestId("request-send").click();await expect(page.getByTestId("request-success")).toBeVisible({timeout:8000});expect(Date.now()-started).toBeLessThan(9000);
 const {data:slow}=await db.from("page_requests").select("id").eq("account_id",id).eq("name","Slow").single();
 expect(slow?.id).toBeTruthy();
 await expect.poll(async()=> (await db.from("page_connection_deliveries").select("status").eq("request_id",slow!.id).single()).data?.status,{timeout:15000}).toBe("sent");
 expect((await db.from("subscriptions").update({status:"canceled",current_period_end:new Date(0).toISOString()}).eq("user_id",id)).error).toBeNull();
 await page.goto(path);await expect(page.getByTestId("page-book-link")).toHaveCount(0);await expect(page.getByTestId("page-name")).toHaveText("Garden");
 const other=await businessBuyer();const outsider=await browser.newContext({baseURL:"http://localhost:3000"});
 try{await signInBuyer(outsider,other.email);const p=await outsider.newPage();await p.goto("/dashboard/connections");await expect(p.getByTestId("connection-row-"+c!.id)).toHaveCount(0);}finally{await outsider.close();}
 await page.goto("/dashboard/connections");await expect(page.getByTestId("connections")).toContainText("Connections are part of Business and Agency.");
 expect((await db.from("subscriptions").update({status:"active",current_period_end:new Date(Date.now()+86400000).toISOString()}).eq("user_id",id)).error).toBeNull();
 await page.goto(path);await expect(page.getByTestId("page-book-link")).toBeVisible();
 for(const lang of ["en","de","uk"]){await page.setViewportSize({width:320,height:800});await page.goto((lang==="en"?"":"/"+lang)+"/dashboard/connections");await dismissCookies(page);await expect(page.getByTestId("connections")).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);}

});
