import { getCurrentUser } from "@/modules/auth/server";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";
import { codesCsv, exportFileName, exportJson, parseExportFormat } from "@/modules/portability";
import { collectAccountExport } from "@/modules/portability/server";
import messages from "@/messages/data-export";
import { requestOrigin } from "@/app/_lib/origin";

/** Codex rule 5: every code and order of the signed-in account. ?format=csv (codes) or ?format=json (codes and orders). */
export async function GET(request: Request, ctx: RouteContext<"/[lang]/dashboard/export-data">) {
  const { lang } = await ctx.params;
  const t = await messages.load(isLocale(lang) ? lang : DEFAULT_LOCALE);

  const user = await getCurrentUser();
  if (!user) return new Response(t.signIn, { status: 401 });

  const format = parseExportFormat(new URL(request.url).searchParams.get("format"));
  if (!format) return new Response(t.unknownFormat, { status: 400 });

  const now = new Date();
  const data = await collectAccountExport(user, await requestOrigin(), now);
  const body = format === "csv" ? codesCsv(data.codes) : exportJson(data);
  return new Response(body, {
    headers: {
      "Content-Type": format === "csv" ? "text/csv; charset=utf-8" : "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportFileName(format, now)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
