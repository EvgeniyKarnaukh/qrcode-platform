import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { page$, scan, uniqueEmail } from "./helpers";

/** C-16 F08: deleting an account is not a reason to stop its printed codes (ADR 0003, Privacy Policy). */
test("paid codes keep redirecting after their owner's account is deleted", async ({ page, request }, info) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("local Supabase required");
  const db = createClient(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const destination = `https://example.com/deleted-${Date.now()}`;

  await page.goto(page$("/create"));
  await page.locator('input[name="destination"]').fill(destination);
  await page.locator('input[name="consent"]').check();
  await page.locator('form button[type="submit"]').click();
  await page.getByTestId("fake-email").fill(uniqueEmail(`deleted-${info.project.name}`));
  await page.getByTestId("fake-pay").click();
  const slug = (await page.getByTestId("code-ready").getAttribute("data-slug"))!;

  const { data: code } = await db.from("codes").select("owner_id").eq("slug", slug).single();
  expect(code!.owner_id).toBeTruthy();
  expect((await db.auth.admin.deleteUser(code!.owner_id)).error).toBeNull();
  const orphan = await db.from("codes").select("owner_id, status").eq("slug", slug).single();
  expect(orphan.data).toEqual({ owner_id: null, status: "active" });
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });

  await db.from("codes").update({ status: "archived" }).eq("slug", slug);
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });
});
