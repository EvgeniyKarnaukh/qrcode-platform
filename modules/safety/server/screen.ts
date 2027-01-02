import "server-only";
import { checkDestination, checkDestinations, type CheckContext } from "./link-check.ts";

export type ScreenResult = { allowed: true } | { allowed: false; threats: string[] };

/**
 * The gate before any destination is saved (new code, changed link, bulk row).
 * Only a confirmed Google match blocks the save; if Google is down or not set up,
 * the save goes ahead and the daily recheck covers it.
 */
export async function screenDestination(url: string, context: CheckContext, codeId: string | null = null, privateLink = false): Promise<ScreenResult> {
  const verdict = await checkDestination(url, context, codeId, privateLink);
  return verdict.verdict === "unsafe" ? { allowed: false, threats: verdict.threats } : { allowed: true };
}

/** The same gate for a list of links. Returns the ones Google confirms as dangerous. */
export async function unsafeDestinations(urls: string[], context: CheckContext): Promise<Set<string>> {
  const verdicts = await checkDestinations(urls, context);
  return new Set([...verdicts].filter(([, v]) => v.verdict === "unsafe").map(([url]) => url));
}
