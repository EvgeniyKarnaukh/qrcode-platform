import "server-only";
import { cookies } from "next/headers";
import { CONSENT_COOKIE, parseConsent } from "@/modules/consent";
import { parseSource, SOURCE_COOKIE, type Attribution } from "../domain/source.ts";

/** Marketing is optional; invalid or missing consent/source cannot affect checkout. */
export async function checkoutSource(): Promise<Attribution | null> {
  try {
    const jar = await cookies();
    if (!parseConsent(jar.get(CONSENT_COOKIE)?.value)?.analytics) return null;
    return parseSource(jar.get(SOURCE_COOKIE)?.value, Date.now());
  } catch { return null; }
}
