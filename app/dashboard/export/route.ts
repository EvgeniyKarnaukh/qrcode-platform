import { getCurrentUser } from "@/modules/auth/server";
import { buildCodesZip } from "@/modules/bulk/server";
import { requestOrigin } from "../../_lib/origin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** ZIP of the owner's codes: ?batch=<id> for one bulk create, nothing for every code. */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in first", { status: 401 });

  const batch = new URL(request.url).searchParams.get("batch");
  if (batch && !UUID.test(batch)) return new Response("Unknown batch", { status: 404 });

  const zip = await buildCodesZip(user.id, batch, await requestOrigin());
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
