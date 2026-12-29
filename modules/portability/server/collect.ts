import "server-only";
import {exportRequests} from "@/modules/pages/server";
import pageMessages from "@/messages/page";
import { listOrdersForUser } from "@/modules/billing/server";
import { searchDashboardCodes, shortLinkFor } from "@/modules/codes/server";
import { scanHistory } from "@/modules/analytics/server";
import { getUserEmails } from "@/modules/auth/server";
import { hasPermission, type AccountContext } from "@/modules/workspaces/server";
import { buildAccountExport, withScanHistory, type ExportScan, type AccountExport } from "../domain/export.ts";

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
      shortLink: shortLinkFor(siteOrigin, c),
      name: c.contentType === "page" ? c.name ?? c.slug : c.name,
      contentType: c.contentType,
      destination: c.contentType === "page" ? pageMessages.en.kind : c.destination,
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

/** Selected workspace export: code access follows the role; order history remains owner-only. */
export async function collectWorkspaceExport(account: AccountContext, siteOrigin: string, now: Date, includeScans: boolean): Promise<AccountExport & { scans?: ExportScan[] }> {
  if (!hasPermission(account, "codes.read")) throw new Error("export not allowed");
  // Keep the original free/personal export exactly as before.
  const requests=hasPermission(account,"requests.manage")?await exportRequests(account):[];
  const withRequests=<T extends AccountExport>(data:T)=>requests.length?{...data,requests}:data;
  if (!includeScans && account.isOwner) return withRequests(await collectAccountExport({ id: account.accountId, email: account.email }, siteOrigin, now));
  const [codes, orders, emails] = await Promise.all([
    searchDashboardCodes(account.accountId, { q: "", folder: "", tag: "", status: "all" }),
    hasPermission(account, "billing.manage") ? listOrdersForUser(account.accountId) : [],
    account.isOwner ? new Map([[account.accountId, account.email]]) : getUserEmails([account.accountId]),
  ]);
  const links = new Map(codes.map(c => [c.id, { code: c.slug, shortLink: shortLinkFor(siteOrigin, c) }]));
  const data = buildAccountExport({
    email: emails.get(account.accountId) ?? "",
    now, orders,
    codes: codes.reverse().map(c => ({
      slug: c.slug, shortLink: shortLinkFor(siteOrigin, c), name: c.contentType === "page" ? c.name ?? c.slug : c.name,
      contentType: c.contentType, destination: c.contentType === "page" ? pageMessages.en.kind : c.destination, status: c.status,
      createdAt: c.createdAt, updatedAt: c.updatedAt, paidAt: c.paidAt,
      folder: c.folderName, tags: c.tagNames,
    })),
  });
  if (!includeScans) return withRequests(data);
  // Aggregate country/device/OS rows to one count per code per UTC day.
  const aggregate = new Map<string, ExportScan>();
  for (const row of await scanHistory([...links.keys()])) {
    const link = links.get(row.codeId);
    if (!link) continue;
    const key = `${row.codeId}:${row.day}`;
    const existing = aggregate.get(key);
    if (existing) existing.scans += row.scans;
    else aggregate.set(key, { ...link, day: row.day, scans: row.scans });
  }
  const scans = [...aggregate.values()].sort((a, b) => a.code.localeCompare(b.code) || a.day.localeCompare(b.day));
  return withRequests(withScanHistory(data, scans));
}
