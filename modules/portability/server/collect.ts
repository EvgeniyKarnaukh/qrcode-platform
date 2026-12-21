import "server-only";
import { listOrdersForUser } from "@/modules/billing/server";
import { searchDashboardCodes, shortLinkFor } from "@/modules/codes/server";
import { buildAccountExport, type AccountExport } from "../domain/export.ts";

/** Every code (archived too, oldest first) and every order of one account. */
export async function collectAccountExport(
  user: { id: string; email: string },
  siteOrigin: string,
  now = new Date(),
): Promise<AccountExport> {
  const [codes, orders] = await Promise.all([searchDashboardCodes(user.id, { q: "", folder: "", tag: "", status: "all" }), listOrdersForUser(user.id)]);
  return buildAccountExport({
    email: user.email,
    now,
    codes: codes.reverse().map((c) => ({
      slug: c.slug,
      shortLink: shortLinkFor(siteOrigin, c.slug),
      name: c.name,
      contentType: c.contentType,
      destination: c.destination,
      status: c.status,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      paidAt: c.paidAt,
      folder: c.folderName,
      tags: c.tagNames,
    })),
    orders,
  });
}
