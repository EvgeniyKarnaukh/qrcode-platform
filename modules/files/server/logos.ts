import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { inlineLogo, logoFileId, logoKey, withInlineLogo, withLogoFile } from "../domain/logo.ts";
import { sha256Hex } from "../domain/sigv4.ts";
import { r2Bucket, r2Get, r2Put } from "./r2.ts";

/**
 * Uploaded logos (ADR 0013). Saving writes the database copy first, then R2; showing reads R2
 * first, then the database copy. So R2 can be down, or not set up at all, and nobody notices.
 */

const db = () => serviceSupabase().from("logo_files");
const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Files never change, so what was read once stays right. About 6 MB at 30 KB a logo. */
const CACHE_MAX = 200;
const cache = new Map<string, string>();
function remember(id: string, png: string) {
  cache.delete(id);
  cache.set(id, png);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!);
}

/** After a failure, go straight to the database for a minute instead of making each page wait. */
let r2PausedUntil = 0;
const pauseR2 = (error: unknown) => {
  r2PausedUntil = Date.now() + 60_000;
  console.error(`[files] R2 unavailable, using the database copies: ${reason(error)}`);
};

/**
 * Makes a design ready to be saved: its uploaded logo becomes a file and the design keeps the id.
 * Never throws: if the file cannot be saved, the design is returned with the picture inside, as
 * designs were stored before, and stays fully valid.
 */
export async function storeDesign(style: object | null | undefined): Promise<object | null> {
  const png = inlineLogo(style);
  if (!style || !png) return style ?? null;
  const bytes = new Uint8Array(Buffer.from(png, "base64"));
  const id = sha256Hex(bytes);
  try {
    const { data, error } = await db()
      .upsert({ id, png, used_at: new Date().toISOString() }, { onConflict: "id" })
      .select("r2_bucket")
      .single<{ r2_bucket: string | null }>();
    if (error) throw new Error(error.message);
    remember(id, png);
    const bucket = r2Bucket();
    if (bucket && data.r2_bucket !== bucket && Date.now() >= r2PausedUntil) {
      // Not copied now? The nightly job does it; until then the database copy serves.
      await copyToR2(id, bytes, bucket, AbortSignal.timeout(3000)).catch(pauseR2);
    }
    return withLogoFile(style, id);
  } catch (error) {
    console.error(`[files] logo kept inside the design: ${reason(error)}`);
    return style;
  }
}

export async function copyToR2(id: string, bytes: Uint8Array<ArrayBuffer>, bucket: string, signal: AbortSignal): Promise<void> {
  await r2Put(logoKey(id), bytes, signal);
  const { error } = await db().update({ r2_bucket: bucket }).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Puts the logos back into saved designs, in the same order. Read the result with parseQrStyle. */
export async function loadDesigns(styles: readonly unknown[]): Promise<unknown[]> {
  const ids = [...new Set(styles.map(logoFileId).filter((id) => id !== null))];
  if (ids.length === 0) return [...styles];
  const found = new Map<string, string>();
  for (const id of ids) {
    const png = cache.get(id);
    if (png) found.set(id, png);
  }
  await readFromR2(ids.filter((id) => !found.has(id)), found);
  await readFromDatabase(ids.filter((id) => !found.has(id)), found);
  return styles.map((style) => {
    const id = logoFileId(style);
    if (!id) return style;
    const png = found.get(id);
    if (!png) console.error(`[alert] logo file ${id} is missing in R2 and in the database`);
    return png ? withInlineLogo(style, png) : style;
  });
}

export const loadDesign = async (style: unknown): Promise<unknown> => (await loadDesigns([style]))[0];

async function readFromR2(ids: string[], found: Map<string, string>): Promise<void> {
  if (ids.length === 0 || !r2Bucket() || Date.now() < r2PausedUntil) return;
  const signal = AbortSignal.timeout(2500); // for all of them together
  const queue = [...ids];
  const missing: string[] = [];
  const worker = async () => {
    for (let id = queue.pop(); id; id = queue.pop()) {
      const bytes = await r2Get(logoKey(id), signal);
      if (bytes && sha256Hex(bytes) === id) {
        const png = Buffer.from(bytes).toString("base64");
        found.set(id, png);
        remember(id, png);
      } else {
        missing.push(id);
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.min(10, ids.length) }, worker));
  } catch (error) {
    pauseR2(error);
  }
  // Not there (or damaged): the nightly job copies these again.
  if (missing.length > 0) await db().update({ r2_bucket: null }).in("id", missing);
}

async function readFromDatabase(ids: string[], found: Map<string, string>): Promise<void> {
  for (let i = 0; i < ids.length; i += 20) {
    const { data, error } = await db().select("id, png").in("id", ids.slice(i, i + 20)).returns<{ id: string; png: string }[]>();
    // Better an error page than a design without its logo, which the owner could then save over the real one.
    if (error) throw new Error(`read logos failed: ${error.message}`);
    for (const { id, png } of data ?? []) {
      found.set(id, png);
      remember(id, png);
    }
  }
}
