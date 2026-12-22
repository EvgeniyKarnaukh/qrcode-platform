import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";
import { DEFAULT_LOCALE, isLocale } from "@/modules/i18n";
import workspaceCopy from "@/messages/workspaces";
import { buildCodesZip } from "@/modules/bulk/server";
import { requestOrigin } from "@/app/_lib/origin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** ZIP of the owner's codes: ?batch=<id> for one bulk create, nothing for every code. */
export async function GET(request: Request, ctx: RouteContext<"/[lang]/dashboard/export">) {
  const user = await getCurrentUser();
  const { lang } = await ctx.params;
  const t = await workspaceCopy.load(isLocale(lang) ? lang : DEFAULT_LOCALE);
  if (!user) return new Response(t.errors.signedOut, { status: 401 });
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read")) return new Response(t.errors.notAllowed, { status: 403 });

  const batch = new URL(request.url).searchParams.get("batch");
  if (batch && !UUID.test(batch)) return new Response("Unknown batch", { status: 404 });

  const zip = await buildCodesZip(account.accountId, batch, await requestOrigin());
  if (!zip) return new Response("No codes to download", { status: 404 });

  const name = batch ? `qr-codes-${batch.slice(0, 8)}.zip` : "qr-codes-all.zip";
  return new Response(zip as Uint8Array<ArrayBuffer>, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
