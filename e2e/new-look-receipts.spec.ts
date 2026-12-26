import { expect,test } from "@playwright/test";
import { captureC27,dismissCookies } from "./new-look-c27-helpers";
import { signInBuyer,uniqueEmail } from "./helpers";

test("Receipts: list and screen use the unchanged print document",async ({page,context},info)=>{
  test.setTimeout(150_000);
  const email=uniqueEmail("c27-receipt");
  await page.goto("/create");
  await page.getByTestId("create-destination").fill("https://example.com/receipt");
  await page.getByTestId("create-consent").check();
  await page.getByTestId("create-checkout").click();
  await page.getByTestId("fake-email").fill(email);
  await page.getByTestId("fake-pay").click();
  await expect(page.getByTestId("code-ready")).toBeVisible();
  await signInBuyer(context,email);
  await page.setViewportSize({width:info.project.name==="mobile"?360:1280,height:800});
  await page.goto("/dashboard/receipts");
  await expect(page.getByTestId("receipt-row")).toHaveCount(1);
  await dismissCookies(page);
  await captureC27(page,"receipts-list");
  await page.getByTestId("receipt-open").click();
  const screen=page.getByTestId("receipt-screen"),print=page.getByTestId("receipt-print");
  await expect(screen).toBeVisible(); await expect(print).toBeHidden();
  const number=await page.getByTestId("receipt-number").innerText(),total=await page.getByTestId("receipt-amount").innerText();
  await expect(page.getByTestId("receipt-total")).toHaveText(total);
  await captureC27(page,"receipt-screen");
  await page.emulateMedia({media:"print"});
  await expect(print).toBeVisible(); await expect(screen).toBeHidden();
  await expect(print).toContainText(number); await expect(print).toContainText(total);
  await test.info().attach("receipt-print",{body:await page.screenshot({fullPage:true}),contentType:"image/png"});
  await page.emulateMedia({media:"screen"});
  const path=new URL(page.url()).pathname;
  for(const lang of ["en","de","uk"]){
    await page.setViewportSize({width:360,height:800});
    await page.goto(`${lang==="en"?"":"/"+lang}${path}`);
    await expect(screen).toBeVisible();
    await captureC27(page,`receipt-${lang}`);
  }
});
