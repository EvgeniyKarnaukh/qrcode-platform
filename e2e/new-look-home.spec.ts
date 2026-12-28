import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import jsQR from "jsqr";
import { LANDING_SLUGS } from "../app/_components/landing/slugs";
import { captureC27 } from "./new-look-c27-helpers";

const kinds = ["website", "wifi", "contact", "whatsapp", "text", "email", "phone", "sms", "location"];
async function pick(page: Page, kind: string, keyboard = false) {
  const button = page.getByTestId("kind-picker");
  await button.click();
  const choice = page.getByTestId(`kind-${kind}`);
  await expect(choice).toBeVisible();
  if (keyboard) { await choice.focus(); await page.keyboard.press("Enter"); }
  else await choice.click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName ?? ""))).toBe(true);
}
async function downloadPng(page: Page) {
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByTestId("free-download-png").click()]);
  const bytes = await readFile((await file.path())!);
  // Decode the actual downloaded file at phone-camera resolution; serialising
  // all 1200px of RGBA through Playwright is unnecessarily expensive.
  const pixels = await page.evaluate(async (base64) => {
    const img = new Image(); img.src = "data:image/png;base64," + base64; await img.decode();
    const canvas = document.createElement("canvas"); canvas.width = 400; canvas.height = Math.round(img.height * 400 / img.width);
    const ctx = canvas.getContext("2d")!; ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { data: Array.from(ctx.getImageData(0, 0, canvas.width, canvas.height).data), width: canvas.width, height: canvas.height };
  }, bytes.toString("base64"));
  const decoded = jsQR(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height);
  expect(decoded).not.toBeNull();
  return { data: decoded!.data, bytes };
}

test("home states, generator downloads, sheets and scan warning", async ({page, request}, info) => {
  test.setTimeout(180_000);
  await page.setViewportSize({width:info.project.name === "mobile" ? 360 : 1280, height:800});
  const requests: string[] = [];
  page.on("request", r => { if (new URL(r.url()).hostname === "www.googletagmanager.com") requests.push(r.url()); });
  const html = await (await request.get("/")).text();
  for (const slug of [...LANDING_SLUGS,"codex","pricing","faq","help"]) expect(html).toContain(`href="/${slug}"`);
  await page.goto("/");
  const accept = page.getByTestId("cookie-accept"), reject = page.getByTestId("cookie-reject");
  await expect(reject).toBeVisible();
  const style = (el: Element) => {const r = el.getBoundingClientRect();return [r.width,r.height,getComputedStyle(el).backgroundColor,getComputedStyle(el).color];};
  expect(await accept.evaluate(style)).toEqual(await reject.evaluate(style));
  await captureC27(page,"home-cookies");
  await reject.click();
  expect(requests).toEqual([]);
  await expect(page.getByTestId("free-download-png")).toBeDisabled();
  await captureC27(page,"home-empty");
  if (info.project.name === "mobile") {
    const toggle=page.getByTestId("public-menu-toggle"), menu=page.getByTestId("public-menu");
    await toggle.click();
    await expect(menu).toBeVisible();
    for (const [id,path] of [["codes","dashboard"],["pricing","pricing"],["help","help"],["rules","codex"]]) {
      await expect(page.getByTestId(`public-menu-${id}`)).toHaveAttribute("href",`/${path}`);
    }
    await captureC27(page,"home-menu");
    await page.keyboard.press("Escape"); await expect(menu).toBeHidden(); await expect(toggle).toBeFocused();
    await toggle.click(); await page.mouse.click(10,10); await expect(menu).toBeHidden();
    await toggle.click(); await page.getByTestId("public-menu-close").click(); await expect(menu).toBeHidden();
  }
  await page.getByTestId("kind-picker").click(); await captureC27(page,"home-types"); await page.getByTestId("kind-picker").click();
  for (const kind of kinds) await pick(page,kind);
  for (const kind of kinds) await pick(page,kind,true);
  await pick(page,"website");
  const url = "https://example.com/menu";
  await page.getByTestId("free-link").fill(url);
  await expect(page.getByTestId("free-download-png")).toBeEnabled();
  const initial = await downloadPng(page);
  expect(initial.data).toBe(url);
  await captureC27(page,"home-ready");
  await page.getByTestId("free-design").click();
  await page.getByTestId("style-rounded").click();
  await captureC27(page,"home-design");
  await page.getByTestId("style-more-settings").click();
  await page.getByTestId("style-foreground").fill("#ffffff");
  await page.getByTestId("free-design-close").click();
  await expect(page.getByTestId("free-scan-warning")).toContainText("could not read");
  await captureC27(page,"home-unreadable");
  await page.getByTestId("free-design").click();
  await page.getByTestId("style-foreground").fill("#0b2a3b");
  await page.getByTestId("free-design-close").click();
  const styled = await downloadPng(page);
  expect(styled.data).toBe(url);
  expect(styled.bytes.equals(initial.bytes)).toBe(false);
  await page.getByTestId("free-print").click();
  await captureC27(page,"home-print");
  const [pdf] = await Promise.all([page.waitForEvent("download"),page.getByTestId("download-pdf").click()]);
  expect(pdf.suggestedFilename()).toMatch(/\.pdf$/);
  expect((await readFile((await pdf.path())!)).subarray(0, 5).toString()).toBe("%PDF-");
  await page.getByTestId("print-qr").click();
  await expect.poll(()=>page.frames().length).toBeGreaterThan(1);
  await page.getByTestId("free-print-close").click();
  await pick(page,"wifi",true);
  await page.getByTestId("free-wifi-ssid").fill("Cafe Guest");
  await page.getByTestId("free-wifi-password").fill("testpassword");
  expect((await downloadPng(page)).data).toBe("WIFI:T:WPA;S:Cafe Guest;P:testpassword;;");
  await page.getByTestId("home-all-types-toggle").click();
  await captureC27(page,"home-links");
  if (info.project.name === "mobile") {
    for (const path of ["pricing", "help", "rules"]) {
      await page.goto("/");
      await page.getByTestId("public-menu-toggle").click();
      await page.getByTestId(`public-menu-${path}`).click();
      await expect(page).toHaveURL(new RegExp(`/${path === "rules" ? "codex" : path}$`));
    }
  }
});

test("mobile menu works before scripts and ten locales fit 320px", async ({page}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/_next\/static\/.*\.js/,async r=>{await held;await r.continue();});
  await page.goto("/",{waitUntil:"commit"});
  await page.getByTestId("public-menu-toggle").click();
  await expect(page.getByTestId("public-menu-pricing")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("public-menu")).toBeHidden();
  release();
  for (const lang of ["en","de","fr","es","it","pt","nl","pl","uk","tr"]) {
    await page.goto(lang==="en" ? "/" : `/${lang}`);
    await expect(page.getByTestId("kind-picker")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.evaluate(()=>document.fonts.ready);
    // No word of the comparison table is wider than its column.
    expect(await page.locator("#permanent th").evaluateAll(cells=>cells.filter(cell=>cell.scrollWidth > cell.clientWidth).map(cell=>cell.textContent))).toEqual([]);
    await page.getByTestId("public-menu-toggle").click();
    expect(await page.getByTestId("public-menu").evaluate(el=>el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press("Escape");
  }
});

test("print once: the menus change by themselves, stop on request and stand still with reduced motion", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const block=page.getByTestId("print-once"), play=page.getByTestId("print-once-play"), address=page.getByTestId("print-once-address");
  await block.scrollIntoViewIfNeeded();
  await expect(play).toHaveAttribute("data-playing","true");
  await expect(address).toHaveText(/winter$/);
  await play.click();
  await expect(play).toHaveAttribute("data-playing","false");
  await page.getByTestId("print-once-brunch").click();
  await expect(page.getByTestId("print-once-brunch")).toHaveAttribute("aria-pressed","true");
  await page.waitForTimeout(3_500);
  await expect(address).toHaveText(/brunch$/);
  await expect(page.getByTestId("offer-make")).toHaveAttribute("href","/create");

  await page.emulateMedia({reducedMotion:"reduce"});
  await page.reload();
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(3_500);
  await expect(play).toHaveAttribute("data-playing","false");
  await expect(address).toHaveText(/summer$/);
  expect(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running").length)).toBe(0);
});

test("drawn menus fit the phone in ten languages", async ({page}) => {
  test.setTimeout(90_000);
  for (const lang of ["en","de","fr","es","it","pt","nl","pl","uk","tr"]) {
    await page.goto(lang==="en" ? "/" : `/${lang}`);
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.locator("[data-fit]").evaluateAll(texts=>texts.filter(t=>(t as SVGTextElement).getComputedTextLength()>146).map(t=>t.textContent)),lang).toEqual([]);
  }
});

test("the pond fills a short page and gives way to a long one", async ({page}) => {
  await page.setViewportSize({width:393,height:850});
  await page.goto("/login");
  const scene=page.getByTestId("landscape").locator("svg");
  await expect(scene).toBeVisible();
  // One light breath of wind: it ends within five seconds, and nothing is cut at the top of the strip meanwhile.
  const wind=await page.evaluate(()=>{
    const strip=document.querySelector("[data-testid=landscape]")!;
    const motions=document.getAnimations().filter(a=>strip.contains((a.effect as KeyframeEffect).target));
    motions.forEach(a=>a.pause());
    const cut:number[]=[];
    for (let time=0; time<=5000; time+=250) {
      motions.forEach(a=>{a.currentTime=time;});
      const top=Math.min(...[...strip.querySelectorAll(".pond-reed,.pond-lily")].map(e=>e.getBoundingClientRect().top));
      if (top<strip.getBoundingClientRect().top) cut.push(time);
    }
    return {names:[...new Set(motions.map(a=>(a as CSSAnimation).animationName))].sort(),end:Math.max(...motions.map(a=>Number(a.effect!.getComputedTiming().endTime))),cut};
  });
  expect(wind.names).toEqual(["pond-open","pond-sway"]);
  expect(wind.end).toBeLessThanOrEqual(5000);
  expect(wind.cut).toEqual([]);
  await page.setViewportSize({width:393,height:560});
  await expect(scene).toBeHidden();
});
