import "server-only";
import pageMessages from "@/messages/page";
import type { Locale } from "@/modules/i18n";
import { listCodesForOwner, shortLinkFor } from "@/modules/codes/server";
import { getScanTotals } from "@/modules/analytics/server";
import { getEntitlements } from "@/modules/entitlements/server";
import { can } from "@/modules/entitlements";
import { getClient, hasPermission, type AccountContext } from "@/modules/workspaces/server";
import { requestOrigin } from "@/app/_lib/origin";
import type { ClientReportRow } from "./report-data";

/** Both the page and CSV use the same live account, client and plan checks. */
export async function readClientReport(account: AccountContext, id: string, locale: Locale = "en") {
  if (!hasPermission(account, "codes.read")) return { state: "forbidden" as const };
  const e = await getEntitlements(account.accountId);
  if (!can(e, "client_workspaces")) return { state: "plan" as const };
  const client = await getClient(account, id);
  if (!client) return { state: "missing" as const };
  const included = can(e, "client_reports");
  const [codes, totals, origin] = await Promise.all([
    listCodesForOwner(account.accountId, { clientId: client.id }),
    included ? getScanTotals(account.accountId, 30) : new Map<string, number>(),
    requestOrigin(),
  ]);
  const { kind } = await pageMessages.load(locale);
  const rows: (ClientReportRow & { id: string; status: string })[] = codes.map(c => ({
    id: c.id, status: c.status, name: c.contentType === "page" ? `${c.name ?? c.slug} · ${kind}` : c.name ?? c.slug,
    shortLink: shortLinkFor(origin, c), scans: totals.get(c.id) ?? 0,
  }));
  return { state: "ok" as const, client, rows, included };
}
