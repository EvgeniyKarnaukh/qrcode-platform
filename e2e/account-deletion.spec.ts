import { expect, test } from "@playwright/test";
import { buyCode, localDb, scan, uniqueEmail } from "./helpers";

/** C-16 F08: deleting an account is not a reason to stop its printed codes (ADR 0003, Privacy Policy). */
test("paid codes keep redirecting after their owner's account is deleted", async ({ page, request }, info) => {
  const db = localDb();
  const destination = `https://example.com/deleted-${Date.now()}`;
  const slug = await buyCode(page, destination, uniqueEmail(`deleted-${info.project.name}`));

  const { data: code } = await db.from("codes").select("owner_id").eq("slug", slug).single();
  expect(code!.owner_id).toBeTruthy();
  expect((await db.auth.admin.deleteUser(code!.owner_id)).error).toBeNull();
  const orphan = await db.from("codes").select("owner_id, status").eq("slug", slug).single();
  expect(orphan.data).toEqual({ owner_id: null, status: "active" });
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });

  await db.from("codes").update({ status: "archived" }).eq("slug", slug);
  expect(await scan(request, `/qr/${slug}`)).toEqual({ status: 302, location: destination });
});
