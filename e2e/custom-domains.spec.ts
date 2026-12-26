import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { openAccountMenu, openCardRow, openDashboardCard, openSheet, signInBuyer, uniqueEmail } from "./helpers";

/** Own domains (ADR 0015): connect, use, move, disconnect. The outside world is e2e/fake-domains.mjs. */
const FAKE = "http://localhost:12113";
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

async function account(tag: string, plan?: "business") {
  const admin = db();
  const email = uniqueEmail(tag);
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  expect(created.error).toBeNull();
  const id = created.data.user!.id;
  if (plan) {
    const now = Date.now();
    const { error } = await admin.from("subscriptions").insert({
      user_id: id, plan, period: "monthly", status: "active",
      stripe_customer_id: `cus_${unique()}`, stripe_subscription_id: `sub_${unique()}`,
      current_period_start: new Date(now).toISOString(), current_period_end: new Date(now + 30 * 86_400_000).toISOString(),
    });
    expect(error).toBeNull();
  }
  return { id, email };
}

async function code(ownerId: string, name: string) {
  const slug = `dom-${unique()}`;
  const { data, error } = await db().from("codes").insert({
    owner_id: ownerId, slug, name, destination: "https://example.com/menu", status: "active", paid_at: new Date().toISOString(),
  }).select("id").single();
  expect(error).toBeNull();
  return { id: data!.id as string, slug };
}

const outside = (request: APIRequestContext, facts: object) => request.post(`${FAKE}/__set`, { data: facts });

/** What the Worker sends the app for a scan on a customer domain that KV cannot answer. */
async function scanOn(request: APIRequestContext, host: string, slug: string) {
  const res = await request.get(`/qr/${slug}`, { maxRedirects: 0, headers: { "x-ltqr-link-host": host } });
  return res.status();
}

const cardOf = (page: Page, slug: string) => page.locator(`[data-testid=code-card][data-slug="${slug}"]`);

test("Business connects a domain, puts it on codes, and disconnects it", async ({ page, context, request }) => {
  test.slow();
  const owner = await account("domain", "business");
  const stranger = await account("domain-stranger");
  const [menu, flyer] = [await code(owner.id, "Menu"), await code(owner.id, "Flyer")];
  const foreign = await code(stranger.id, "Foreign");
  const host = `go.b${unique()}.com`;
  await signInBuyer(context, owner.email);

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/dashboard");
  await openAccountMenu(page);
  await page.getByTestId("dashboard-domains-link").click();
  await expect(page.getByTestId("domains-usage")).toContainText("0 of 1");
  await page.getByTestId("domain-input").fill("brand.com");
  await page.getByTestId("domain-add").click();
  await expect(page.getByTestId("domain-add-status")).toContainText("go.brand.com");

  await page.getByTestId("domain-input").fill(`https://${host.toUpperCase()}/`);
  await page.getByTestId("domain-add").click();
  const card = page.getByTestId("domain-card");
  await expect(card).toHaveAttribute("data-state", "waiting_dns");
  await expect(page.getByTestId("domains-full")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const target = (await card.getByText(/\.customers\.ltqr\.net$/).textContent())!;

  // Someone else's record proves nothing.
  await outside(request, { hostname: host, cname: "aaaaaaaaaaaaaaaa.customers.ltqr.net" });
  await page.getByTestId("domain-check").click();
  await expect(page.getByTestId("domain-check-status")).toContainText("We do not see the record yet");
  await expect(card).toHaveAttribute("data-state", "waiting_dns");

  await outside(request, { hostname: host, cname: target });
  await page.getByTestId("domain-check").click();
  await expect(card).toHaveAttribute("data-state", "issuing");
  expect(await scanOn(request, host, menu.slug)).toBe(404); // not connected yet

  await outside(request, { hostname: host, answers: true });
  await page.getByTestId("domain-check").click();
  await expect(card).toHaveAttribute("data-state", "active");

  expect(await scanOn(request, host, menu.slug)).toBe(302);
  expect(await scanOn(request, host, foreign.slug)).toBe(404);
  expect((await request.get(`/qr/${foreign.slug}`, { maxRedirects: 0 })).status()).toBe(302);

  // One code, then all.
  await page.goto("/dashboard");
  const detailCard = await openDashboardCard(cardOf(page, menu.slug));
  await openCardRow(detailCard, "code-address-toggle");
  await detailCard.getByTestId("code-address").selectOption(host);
  await detailCard.getByTestId("code-address-save").click();
  await expect(detailCard).toContainText(`https://${host}/${menu.slug}`);
  await page.goto("/dashboard");
  const flyerCard = await openDashboardCard(cardOf(page, flyer.slug));
  await expect(flyerCard).not.toContainText(`https://${host}/`);
  await page.goto("/dashboard/domains");
  await page.getByTestId("domain-use-all").click();
  await expect(page.getByTestId("domain-codes")).toContainText("Changed 1 code");
  // The new screen replaces the count with its success message until the next load.
  await page.reload();
  await expect(page.getByTestId("domain-codes")).toContainText("2 codes");

  // In use: cannot be disconnected.
  await openSheet(page.getByTestId("domain-remove-open"), page.getByTestId("domain-remove-sheet"));
  await expect(page.getByTestId("domain-remove-keep")).toBeFocused();
  await page.getByTestId("domain-remove").click();
  await expect(page.getByTestId("domain-remove-status")).not.toBeEmpty();
  await expect(card).toHaveCount(1);

  // A code given to another account keeps opening on its printed address.
  const moved = await db().from("codes").update({ owner_id: stranger.id }).eq("id", flyer.id);
  expect(moved.error).toBeNull();
  expect(await scanOn(request, host, flyer.slug)).toBe(302);

  // Losing the plan turns nothing off, and going back to ltqr.net stays possible.
  await db().from("subscriptions").update({ status: "canceled" }).eq("user_id", owner.id);
  expect(await scanOn(request, host, menu.slug)).toBe(302);
  await page.goto("/dashboard/domains");
  await expect(page.getByTestId("domains-note")).toBeVisible();
  await page.getByTestId("domain-reset-all").click();
  await expect(page.getByTestId("domain-codes")).toContainText("1 code ");
  expect(await scanOn(request, host, menu.slug)).toBe(302);

  // Nobody shows it any more: disconnect. Codes stop there and keep working on ltqr.net.
  await db().from("codes").update({ link_host: null }).eq("id", flyer.id);
  await page.reload();
  await openSheet(page.getByTestId("domain-remove-open"), page.getByTestId("domain-remove-sheet"));
  await expect(page.getByTestId("domain-remove-keep")).toBeFocused();
  await page.getByTestId("domain-remove").click();
  await expect(card).toHaveCount(0);
  for (const { slug } of [menu, flyer]) {
    expect(await scanOn(request, host, slug)).toBe(404);
    expect((await request.get(`/qr/${slug}`, { maxRedirects: 0 })).status()).toBe(302);
  }
  const left = (await (await request.get(`${FAKE}/__hostnames`)).json()) as { hostname: string }[];
  expect(left.some((h) => h.hostname === host)).toBe(false);
});

test("without a plan nobody can add a domain", async ({ page, context }) => {
  const owner = await account("domain-free");
  await signInBuyer(context, owner.email);
  await page.goto("/dashboard/domains");
  await expect(page.getByTestId("domains-note")).toBeVisible();
  await expect(page.getByTestId("domain-input")).toHaveCount(0);
});

test("the second account to prove the same domain is refused", async () => {
  const [a, b] = [await account("domain-a", "business"), await account("domain-b", "business")];
  const host = `go.c${unique()}.com`;
  const add = (id: string, token: string) =>
    db().rpc("create_custom_domain", { p_account: id, p_hostname: host, p_token: token, p_limit: 1 });
  const token = () => unique().padEnd(16, "0").slice(0, 16);
  expect((await add(a.id, token())).data).toBe("created");
  expect((await add(b.id, token())).data).toBe("created"); // typing a name reserves nothing
  expect((await db().from("custom_domains").update({ status: "issuing" }).eq("account_id", a.id)).error).toBeNull();
  expect((await db().from("custom_domains").update({ status: "issuing" }).eq("account_id", b.id)).error?.code).toBe("23505");
});
