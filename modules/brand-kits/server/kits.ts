import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { can, limitOf } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { loadDesign, loadDesigns, storeDesign } from "@/modules/files/server";
import { hasPermission, type AccountContext } from "@/modules/workspaces/server";
import { parseQrStyle } from "@/modules/qr-render";
import { hasKitRoom, normalizeKitName, parseKitStyle, type BrandKit, type KitError, type KitResult, type KitView } from "../domain/kit.ts";

const columns = "id,name,style,created_at,updated_at";
interface KitRow { id: string; name: string; style: unknown; created_at: string; updated_at: string }
const asKit = (r: KitRow, style: unknown): BrandKit => ({ id: r.id, name: r.name, style: parseQrStyle(style), createdAt: r.created_at, updatedAt: r.updated_at });
const fail = (error: KitError) => ({ ok: false as const, error });
const isUuid = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

export async function listBrandKits(account: AccountContext): Promise<KitResult<{ view: KitView }>> {
  if (!hasPermission(account, "codes.read")) return fail("notAllowed");
  const e = await getEntitlements(account.accountId);
  const included = can(e, "brand_kit");
  const view: KitView = { included, editable: hasPermission(account, "codes.edit"), limit: limitOf(e, "brandKits"), kits: [] };
  if (!included) return { ok: true, view };
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await serviceSupabase().from("brand_kits").select(columns).eq("account_id", account.accountId)
      .order("created_at").order("id").range(offset, offset + 499).returns<KitRow[]>();
    if (error) return fail("failed");
    const styles = await loadDesigns((data ?? []).map((r) => r.style));
    view.kits.push(...(data ?? []).map((r, i) => asKit(r, styles[i])));
    if ((data?.length ?? 0) < 500) return { ok: true, view };
  }
}

async function editGate(account: AccountContext) {
  if (!hasPermission(account, "codes.edit")) return fail("notAllowed");
  const e = await getEntitlements(account.accountId);
  return can(e, "brand_kit") ? { ok: true as const, limit: limitOf(e, "brandKits") } : fail("notIncluded");
}

export async function createBrandKit(account: AccountContext, nameInput: unknown, styleInput: unknown): Promise<KitResult> {
  const gate = await editGate(account);
  if (!gate.ok) return gate;
  const name = normalizeKitName(nameInput);
  if (!name) return fail("badName");
  const style = parseKitStyle(styleInput);
  if (!style) return fail("badStyle");
  if (!hasKitRoom(0, gate.limit)) return fail("limit");
  const { data, error } = await serviceSupabase().rpc("create_brand_kit", {
    p_account: account.accountId, p_name: name, p_style: await storeDesign(style), p_limit: gate.limit,
  });
  return error ? fail("failed") : data ? { ok: true } : fail("limit");
}

export async function renameBrandKit(account: AccountContext, id: unknown, nameInput: unknown): Promise<KitResult> {
  const gate = await editGate(account);
  if (!gate.ok) return gate;
  const name = normalizeKitName(nameInput);
  if (!name) return fail("badName");
  if (!isUuid(id)) return fail("notFound");
  const { data, error } = await serviceSupabase().from("brand_kits").update({ name })
    .eq("account_id", account.accountId).eq("id", id).select("id").maybeSingle();
  return error ? fail("failed") : data ? { ok: true } : fail("notFound");
}
export async function deleteBrandKit(account: AccountContext, id: unknown): Promise<KitResult> {
  const gate = await editGate(account);
  if (!gate.ok) return gate;
  if (!isUuid(id)) return fail("notFound");
  const { data, error } = await serviceSupabase().from("brand_kits").delete()
    .eq("account_id", account.accountId).eq("id", id).select("id").maybeSingle();
  return error ? fail("failed") : data ? { ok: true } : fail("notFound");
}
export async function getBrandKit(account: AccountContext, id: unknown): Promise<KitResult<{ kit: BrandKit }>> {
  const gate = await editGate(account);
  if (!gate.ok) return gate;
  if (!isUuid(id)) return fail("notFound");
  const { data, error } = await serviceSupabase().from("brand_kits").select(columns)
    .eq("account_id", account.accountId).eq("id", id).maybeSingle<KitRow>();
  return error ? fail("failed") : data ? { ok: true, kit: asKit(data, await loadDesign(data.style)) } : fail("notFound");
}
