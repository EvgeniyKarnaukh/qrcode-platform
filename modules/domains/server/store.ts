import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import type { DomainStatus } from "../domain/domain.ts";

export interface DomainRow {
  id: string;
  account_id: string;
  hostname: string;
  token: string;
  status: DomainStatus;
  cf_hostname_id: string | null;
  broken: boolean;
}
export const DOMAIN_COLUMNS = "id, account_id, hostname, token, status, cf_hostname_id, broken";
export const domainsTable = () => serviceSupabase().from("custom_domains");

/** One domain of one account. Throws when the database does not answer. */
export async function readDomain(accountId: string, id: unknown): Promise<DomainRow | null> {
  if (typeof id !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const { data, error } = await domainsTable()
    .select(DOMAIN_COLUMNS)
    .eq("account_id", accountId)
    .eq("id", id)
    .maybeSingle<DomainRow>();
  if (error) throw new Error(`read domain failed: ${error.message}`);
  return data;
}
