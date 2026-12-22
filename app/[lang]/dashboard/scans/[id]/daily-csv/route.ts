import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { getEntitlements } from "@/modules/entitlements/server";
import { can } from "@/modules/entitlements";
import { dailyScansCsv, parseAdvancedPeriod } from "@/modules/analytics";
import { getAdvancedCodeStats } from "@/modules/analytics/server";
import messages from "@/messages/analytics";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";

export async function GET(request: Request, ctx: RouteContext<"/[lang]/dashboard/scans/[id]/daily-csv">) {
  const { lang, id } = await ctx.params;
  const t = await messages.load(isLocale(lang) ? lang : DEFAULT_LOCALE);
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read") || !can(await getEntitlements(account.accountId), "advanced_stats")) {
    return new Response(t.advancedNote, { status: 403 });
  }
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return new Response(null, { status: 404 });
  const period = parseAdvancedPeriod(new URL(request.url).searchParams.get("days"));
  const result = await getAdvancedCodeStats(account.accountId, id, period);
  if (!result) return new Response(null, { status: 404 });
  return new Response(dailyScansCsv(result.stats.byDay), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="scans-${id}-${period}d.csv"`,
    },
  });
}
