import "server-only";
import type { LinkHostRecord } from "@/modules/redirect";
import { domainsTable } from "./store.ts";

/** Who connected this domain, or null. Throws on a database outage, so it is never mistaken for "nobody". */
export async function resolveLinkHost(host: string): Promise<LinkHostRecord | null> {
  const { data, error } = await domainsTable()
    .select("account_id")
    .eq("hostname", host)
    .eq("status", "active")
    .maybeSingle<{ account_id: string }>();
  if (error) throw new Error(`read domain ${host} failed: ${error.message}`);
  return data ? { v: 1, accountId: data.account_id } : null;
}
