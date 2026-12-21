import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import type { CodeFilters, CodeLabel, CodeLabels, LabelKind } from "../domain/organization.ts";
import { fromRow, type Code, type CodeRow } from "./repository.ts";

type SearchRow = { code: CodeRow; folder_id: string | null; folder_name: string | null; tag_ids: string[]; tag_names: string[] };
export type OrganizedCode = Code & CodeLabels;
const CHUNK = 500;

/** The DB applies every filter before returning any rows. Include archived codes. */
export async function searchDashboardCodes(ownerId: string, filters: CodeFilters): Promise<OrganizedCode[]> {
  const result: OrganizedCode[] = [];
  for (let offset = 0; ; offset += CHUNK) {
    const { data, error } = await serviceSupabase().rpc("search_dashboard_codes", {
      p_owner: ownerId, p_query: filters.q, p_folder: filters.folder || null,
      p_tag: filters.tag || null, p_status: filters.status,
    }).range(offset, offset + CHUNK - 1);
    if (error) throw new Error(`search dashboard failed: ${error.message}`);
    if (!Array.isArray(data)) throw new Error("search dashboard returned invalid rows");
    const rows = data as SearchRow[];
    result.push(...rows.map((r) => ({
      ...fromRow(r.code), folderId: r.folder_id, folderName: r.folder_name,
      tagIds: r.tag_ids, tagNames: r.tag_names,
    })));
    if (rows.length < CHUNK) return result;
  }
}

export async function accountHasCodes(ownerId: string): Promise<boolean> {
  const { data, error } = await serviceSupabase().from("codes").select("id")
    .eq("owner_id", ownerId).neq("status", "pending_payment").limit(1);
  if (error) throw new Error(`read account codes failed: ${error.message}`);
  return Boolean(data?.length);
}

export async function listCodeLabels(ownerId: string): Promise<CodeLabel[]> {
  const result: CodeLabel[] = [];
  for (let offset = 0; ; offset += CHUNK) {
    const { data, error } = await serviceSupabase().from("code_labels").select("id, kind, name")
      .eq("owner_id", ownerId).order("name").order("id").range(offset, offset + CHUNK - 1).returns<CodeLabel[]>();
    if (error) throw new Error(`list code labels failed: ${error.message}`);
    result.push(...(data ?? []));
    if ((data?.length ?? 0) < CHUNK) return result;
  }
}

export type LabelResult = "saved" | "duplicate" | "failed";

export async function changeCodeLabel(
  ownerId: string, kind: LabelKind, change: { name: string; id?: string } | { id: string; remove: true },
): Promise<LabelResult> {
  const table = serviceSupabase().from("code_labels");
  const mutation = "remove" in change
    ? table.delete().eq("owner_id", ownerId).eq("kind", kind).eq("id", change.id)
    : change.id
      ? table.update({ name: change.name }).eq("owner_id", ownerId).eq("kind", kind).eq("id", change.id)
      : table.insert({ owner_id: ownerId, kind, name: change.name });
  const { data, error } = await mutation.select("id").maybeSingle();
  if (error?.code === "23505") return "duplicate";
  if (error || !data) return "failed";
  return "saved";
}

export async function setCodeLabels(ownerId: string, codeId: string, folderId: string | null, tags: string[]): Promise<boolean> {
  const { data, error } = await serviceSupabase().rpc("set_code_labels", {
    p_owner: ownerId, p_code: codeId, p_folder: folderId, p_tags: tags,
  });
  return !error && data === true;
}
