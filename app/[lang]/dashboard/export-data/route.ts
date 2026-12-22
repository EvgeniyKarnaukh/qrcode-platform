import { getCurrentUser } from "@/modules/auth/server";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";
import { codesCsv, exportFileName, exportJson, parseExportFormat, scansCsv } from "@/modules/portability";
import { collectWorkspaceExport } from "@/modules/portability/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import messages from "@/messages/data-export";
import { requestOrigin } from "@/app/_lib/origin";

/** Codex rule 5: every code and order of the signed-in account. ?format=csv (codes) or ?format=json (codes and orders). */
export async function GET(request: Request, ctx: RouteContext<"/[lang]/dashboard/export-data">) {
  const { lang } = await ctx.params;
  const t = await messages.load(isLocale(lang) ? lang : DEFAULT_LOCALE);

  const user = await getCurrentUser();
  if (!user) return new Response(t.signIn, { status: 401 });

  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read")) return new Response(t.signIn, { status: 403 });
  const e = await getEntitlements(account.accountId);
  const full = can(e, "full_export");
  const requested = new URL(request.url).searchParams.get("format");
  if (requested === "scans-csv" && !full) return new Response(t.fullNote, { status: 403 });
  const format = requested === "scans-csv" ? requested : parseExportFormat(requested);
  if (!format) return new Response(t.unknownFormat, { status: 400 });

  const now = new Date();
  const data = await collectWorkspaceExport(account, await requestOrigin(), now, full && format !== "csv");
  const body = format === "csv" ? codesCsv(data.codes) : format === "scans-csv" ? scansCsv(data.scans ?? []) : exportJson(data);
  const filename = format === "scans-csv" ? `lifetimeqrcode-scans-${now.toISOString().slice(0, 10)}.csv` : exportFileName(format, now);
  return new Response(body, {
    headers: {
      "Content-Type": format === "json" ? "application/json; charset=utf-8" : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
