import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";
import workspaceCopy from "@/messages/workspaces";
import pageCopy from "@/messages/page";
import reportCopy from "@/messages/bulk-report";
import { batchReport, codesZip } from "@/modules/bulk/server";
import { requestOrigin } from "@/app/_lib/origin";
import { reportName, reportWriter } from "@/app/_lib/bulk-report";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * ?batch=<id>: ZIP of one bulk create with the customer's PDF report, or only that report with
 * &file=report. `project` and `customer` are printed on the report. No batch: ZIP of every code.
 */
export async function GET(request: Request, ctx: RouteContext<"/[lang]/dashboard/export">) {
  const user = await getCurrentUser();
  const { lang } = await ctx.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = await workspaceCopy.load(locale);
  if (!user) return new Response(t.errors.signedOut, { status: 401 });
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read")) return new Response(t.errors.notAllowed, { status: 403 });

  const query = new URL(request.url).searchParams;
  const batch = query.get("batch");
  if (batch !== null && !UUID.test(batch)) return new Response("Unknown batch", { status: 404 });

  const origin = await requestOrigin();
  const [{ report }, { kind: pageKind }] = await Promise.all([reportCopy.load(locale), pageCopy.load(locale)]);
  const writer = reportWriter(report, locale, {
    project: reportName(query.get("project")),
    customer: reportName(query.get("customer")),
  });

  if (batch && query.get("file") === "report") {
    const pdf = await batchReport(account.accountId, batch, origin, writer, pageKind);
    if (!pdf) return new Response("No codes to download", { status: 404 });
    return download(oneChunk(pdf), "application/pdf", `qr-codes-report-${batch.slice(0, 8)}.pdf`);
  }

  const zip = await codesZip(account.accountId, batch, origin, batch ? writer : null, pageKind);
  if (!zip) return new Response("No codes to download", { status: 404 });
  return download(zip, "application/zip", batch ? `qr-codes-${batch.slice(0, 8)}.zip` : "qr-codes-all.zip");
}

function* oneChunk(data: Uint8Array) {
  yield data;
}

/** Sends the file in pieces: a function may answer at most 4.5 MB at once, but a stream has no such limit. */
function download(parts: Iterator<Uint8Array>, type: string, name: string): Response {
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const { done, value } = parts.next();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel() {
      parts.return?.();
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
