import { expect, test } from "@playwright/test";
import { startCodeCheckout, localDb, page$, uniqueEmail } from "./helpers";

const day = 86_400_000;

test("review question: the answer is saved and only live, willing, week-old customers are candidates", async ({ page }, info) => {
  const db = localDb();
  const tag = info.project.name;
  const buy = async (email: string, decline: boolean) => {
    await page.goto(page$("/create"));
    await expect(page.getByTestId("no-review")).not.toBeChecked();
    await page.getByTestId("create-destination").fill("https://example.com/review");
    await page.getByTestId("create-consent").check();
    if (decline) await page.getByTestId("no-review").check();
    await page.getByTestId("create-checkout").click();
    await page.getByTestId("fake-email").fill(email);
    await page.getByTestId("fake-pay").click();
    await expect(page.getByTestId("code-ready")).toBeVisible();
    const { data } = await db.from("orders").select("id, review_ask, livemode").eq("email", email).single();
    return data!;
  };
  const yes = uniqueEmail(`review-yes-${tag}`);
  const no = uniqueEmail(`review-no-${tag}`);
  const willing = await buy(yes, false);
  const declined = await buy(no, true);
  expect([willing.review_ask, declined.review_ask]).toEqual([true, false]);

  const paid = new Date(Date.now() - 8 * day).toISOString();
  const age = (livemode: boolean) => db.from("orders").update({ paid_at: paid, livemode }).in("id", [willing.id, declined.id]);
  const candidates = async () => {
    const { data, error } = await db.rpc("billing_review_candidates", {
      p_from: new Date(Date.now() - 45 * day).toISOString(), p_to: new Date(Date.now() - 7 * day).toISOString(),
    });
    expect(error).toBeNull();
    return (data as { email: string }[]).map((row) => row.email);
  };
  expect((await age(false)).error).toBeNull();
  expect(await candidates()).not.toContain(yes); // a test purchase never leads to an email
  expect((await age(true)).error).toBeNull();
  const live = await candidates();
  expect(live).toContain(yes);
  expect(live).not.toContain(no);
  // The daily job tells Trustpilot once, whatever other live rows the database holds.
  const run = () => page.request.get("/api/cron/reviews", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  expect(await (await run()).json()).toMatchObject({ ok: true, enabled: true, failed: 0 });
  const mail = await (await page.request.get("http://localhost:12111/__emails/latest?to=trustpilot-afs@example.com&kind=review")).json();
  expect(mail.html).toContain(`"recipientEmail":"${yes}"`);
  expect(await (await run()).json()).toMatchObject({ sent: 0 });
  // One "no" on another purchase counts for the person.
  expect((await db.from("orders").update({ email: yes.toUpperCase() }).eq("id", declined.id)).error).toBeNull();
  expect(await candidates()).not.toContain(yes);
  expect((await db.from("orders").update({ livemode: false }).in("id", [willing.id, declined.id])).error).toBeNull();
});

test("review question is on every payment form and never blocks it", async ({ page }) => {
  await page.goto(page$("/packs"));
  await expect(page.getByTestId("no-review")).not.toBeChecked();
  await page.goto(page$("/pricing"));
  await page.getByTestId("choose-business").click();
  await expect(page.getByTestId("no-review")).toBeVisible();
  await expect(page.getByTestId("no-review")).not.toBeChecked();
  await startCodeCheckout(page, "https://example.com/no-answer");
});

test("the daily job needs the secret", async ({ request }) => {
  expect((await request.get("/api/cron/reviews")).status()).toBe(404);
});
