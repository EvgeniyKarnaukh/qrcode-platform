import "server-only";
import { alertOps, serviceSupabase } from "@/modules/core/server";
import { logoKey } from "../domain/logo.ts";
import { copyToR2 } from "./logos.ts";
import { deleteUnusedPageImages } from "./page-images.ts";
import { r2Bucket, r2Delete } from "./r2.ts";

const KEEP_UNUSED_DAYS = 30;
const PAGE = 25;
const MAX_COPIES = 1000;
const MAX_DELETES = 500;

export interface FilesJobResult {
  ok: boolean;
  bucket: string | null;
  /** Files copied to R2 that were not there yet (R2 was down, or the bucket is new). */
  copied: number;
  /** Files no design has used for 30 days, removed from both places. */
  deleted: number;
  error?: string;
}

/** Nightly: every file is in R2 as well, and files nobody uses are gone. */
export async function runFilesJob(now = new Date()): Promise<FilesJobResult> {
  const result: FilesJobResult = { ok: true, bucket: r2Bucket(), copied: 0, deleted: 0 };
  try {
    if (result.bucket) result.copied = await copyMissing(result.bucket);
    result.deleted = await deleteUnused(new Date(now.getTime() - KEEP_UNUSED_DAYS * 86_400_000).toISOString(), result.bucket);
    result.deleted += await deleteUnusedPageImages(new Date(now.getTime() - KEEP_UNUSED_DAYS * 86_400_000).toISOString());
  } catch (error) {
    result.ok = false;
    result.error = error instanceof Error ? error.message : String(error);
    await alertOps(
      "Logo storage: the nightly job failed",
      `${result.error}\nLogos keep working from the database copy. Check the R2 bucket "${result.bucket}" and the R2 permission of CLOUDFLARE_API_TOKEN (docs/runbook.md, "Logo storage").`,
    );
  }
  return result;
}

async function copyMissing(bucket: string): Promise<number> {
  let copied = 0;
  while (copied < MAX_COPIES) {
    const { data, error } = await serviceSupabase()
      .from("logo_files")
      .select("id, png")
      .or(`r2_bucket.is.null,r2_bucket.neq."${bucket}"`)
      .order("id")
      .limit(PAGE)
      .returns<{ id: string; png: string }[]>();
    if (error) throw new Error(`read files to copy failed: ${error.message}`);
    if (!data?.length) break;
    // A failure stops the job; each file that was copied is marked, so the next run goes on from there.
    await Promise.all(data.map(({ id, png }) => copyToR2(id, new Uint8Array(Buffer.from(png, "base64")), bucket, AbortSignal.timeout(20_000))));
    copied += data.length;
  }
  return copied;
}

async function deleteUnused(before: string, bucket: string | null): Promise<number> {
  const db = serviceSupabase();
  const { data, error } = await db.rpc("unused_logo_files", { p_before: before, p_limit: MAX_DELETES });
  if (error) throw new Error(`find unused files failed: ${error.message}`);
  const ids = (data ?? []) as string[];
  let deleted = 0;
  for (let i = 0; i < ids.length; i += PAGE) {
    const part = ids.slice(i, i + PAGE);
    // "Not in R2" first: if a design takes the file back meanwhile, the copy job puts it there again.
    const { error: markError } = await db.from("logo_files").update({ r2_bucket: null }).in("id", part);
    if (markError) throw new Error(`mark unused files failed: ${markError.message}`);
    if (bucket) await Promise.all(part.map((id) => r2Delete(logoKey(id), AbortSignal.timeout(20_000))));
    const { data: gone, error: deleteError } = await db.rpc("delete_unused_logo_files", { p_ids: part, p_before: before });
    if (deleteError) throw new Error(`delete unused files failed: ${deleteError.message}`);
    deleted += Number(gone);
  }
  return deleted;
}
