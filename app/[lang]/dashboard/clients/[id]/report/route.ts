import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext } from "@/modules/workspaces/server";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";
import copy from "@/messages/dashboard-team";
import workspaceCopy from "@/messages/workspaces";
import { readClientReport } from "../report-read";
import { clientReportCsv } from "../report-data";

export async function GET(_request: Request, ctx: RouteContext<"/[lang]/dashboard/clients/[id]/report">) {
  const { id, lang } = await ctx.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const [user, t, w] = await Promise.all([getCurrentUser(), copy.load(locale), workspaceCopy.load(locale)]);
  if (!user) return new Response(w.errors.signedOut, { status: 401 });
  const result = await readClientReport(await getAccountContext(user.id, user.email), id, locale);
  if (result.state === "missing") return new Response(w.errors.notFound, { status: 404 });
  if (result.state !== "ok" || !result.included) return new Response(t.reportUnavailable, { status: 403 });
  return new Response(clientReportCsv(result.rows), { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="client-report-${result.client.id}.csv"`,
    "Cache-Control": "private, no-store",
  } });
}
