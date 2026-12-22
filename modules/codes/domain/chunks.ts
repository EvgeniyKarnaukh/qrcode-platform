/**
 * Ids go into the address of a Supabase read or update (`id=in.(…)`), and gateways refuse addresses
 * of about 16 KB. 100 ids are about 4 KB, so long lists are sent in parts, a few at a time.
 */
export const IDS_PER_REQUEST = 100;
const PARALLEL = 5;

/** Runs `work` on every part and joins the results, in order. The first error is thrown once running parts have ended. */
export async function inChunks<T, R>(items: T[], work: (chunk: T[]) => Promise<R[]>, size = IDS_PER_REQUEST): Promise<R[]> {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  const out: R[] = [];
  for (let i = 0; i < chunks.length; i += PARALLEL) {
    const settled = await Promise.allSettled(chunks.slice(i, i + PARALLEL).map(work));
    for (const result of settled) if (result.status === "rejected") throw result.reason;
    for (const result of settled) if (result.status === "fulfilled") out.push(...result.value);
  }
  return out;
}
