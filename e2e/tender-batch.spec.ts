import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { decodePng, page$, scan, signInLinkFor, uniqueEmail } from "./helpers";

const COUNT = 1000;

/** Files of a ZIP written without compression, as ours are: name and bytes. */
function readZip(zip: Buffer): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  let at = 0;
  while (zip.readUInt32LE(at) === 0x04034b50) {
    const size = zip.readUInt32LE(at + 18);
    const name = zip.subarray(at + 30, at + 30 + zip.readUInt16LE(at + 26)).toString();
    const from = at + 30 + zip.readUInt16LE(at + 26) + zip.readUInt16LE(at + 28);
    files.set(name, zip.subarray(from, from + size));
    at = from + size;
  }
  return files;
}

test("a tender batch: 1,000 codes from credits in under a minute, one ZIP with a customer report", async ({ page, request }, info) => {
  test.slow();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

  const email = uniqueEmail(`tender-${info.project.name}`);
  await page.goto(page$("/login"));
  await expect(page.getByTestId("login-email")).toHaveCount(1);
  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("login-sent")).toBeVisible();
  await page.goto(await signInLinkFor(request, email));
  const users = await admin.auth.admin.listUsers({ perPage: 1000 });
  const userId = users.data.users.find((user) => user.email === email)!.id;

  // 1,000 credits, seeded like a paid order: checkout itself is covered by other tests.
  const order = await admin.from("subscriptions").insert({
    user_id: userId, stripe_subscription_id: `sub_${userId}`, stripe_customer_id: `cus_${userId}`,
    plan: "business", period: "monthly", status: "canceled", livemode: false,
  }).select("id").single();
  expect(order.error).toBeNull();
  const invoice = await admin.from("subscription_invoices").insert({
    subscription_id: order.data!.id, user_id: userId, stripe_invoice_id: `in_${userId}`,
    plan: "business", period: "monthly", codes_included: COUNT, currency: "eur", livemode: false,
  }).select("id").single();
  expect(invoice.error).toBeNull();
  const grant = await admin.from("credit_ledger").insert({
    user_id: userId, subscription_invoice_id: invoice.data!.id, reason: "subscription_included", delta: COUNT,
  });
  expect(grant.error).toBeNull();

  await page.goto(page$("/dashboard/bulk"));
  const rows = Array.from({ length: COUNT }, (_, i) => `Stop ${i + 1},https://example.com/stops/${i + 1}`);
  const started = Date.now();
  await page.getByTestId("bulk-file").setInputFiles({
    name: "stops.csv", mimeType: "text/csv", buffer: Buffer.from(`name,url\n${rows.join("\n")}\n`),
  });
  await expect(page.getByTestId("bulk-check")).toHaveAttribute("data-count", String(COUNT));
  await page.getByTestId("bulk-make").click();
  await expect(page.getByTestId("bulk-ready")).toHaveAttribute("data-count", String(COUNT), { timeout: 60_000 });
  const seconds = (Date.now() - started) / 1000;
  info.annotations.push({ type: "1,000 codes made in", description: `${seconds.toFixed(1)} s` });
  expect(seconds).toBeLessThan(60);

  await page.getByTestId("bulk-add-names").click();
  await page.getByTestId("report-project").fill("Bus stops, phase 2");
  await page.getByTestId("report-customer").fill("Example County Council");
  await page.getByTestId("bulk-names-done").click();
  const [zipDownload] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download-batch-zip").click()]);
  const files = readZip(await readFile(await zipDownload.path()));
  const names = [...files.keys()];
  expect(names.filter((n) => n.startsWith("svg/"))).toHaveLength(COUNT);
  expect(names.filter((n) => n.startsWith("png/"))).toHaveLength(COUNT);
  const csv = files.get("codes.csv")!.toString().trim().split("\r\n");
  expect(csv).toHaveLength(COUNT + 1);
  expect(files.get("report.pdf")!.subarray(0, 5).toString()).toBe("%PDF-");

  // The last row, printed and scanned: the picture holds its own link, and that opens the right page.
  const [number, name, link, opens, , png] = csv[COUNT].split(",");
  expect([number, name, opens]).toEqual(["1000", "Stop 1000", "https://example.com/stops/1000"]);
  const printed = await decodePng(page, files.get(png)!);
  expect(printed.toLowerCase()).toBe(link.toLowerCase());
  const opened = await scan(request, printed);
  expect(opened.location).toBe(opens);

  const [report] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download-batch-report").click()]);
  expect(report.suggestedFilename()).toMatch(/\.pdf$/);

  // Later, the list is still there to download again.
  await page.goto(page$("/dashboard/bulk"));
  await page.getByTestId("earlier-lists").getByTestId("bulk-earlier-row").first().click();
  await expect(page.getByTestId("bulk-ready")).toHaveAttribute("data-count", String(COUNT));
});
