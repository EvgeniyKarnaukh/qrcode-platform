import "server-only";
import { randomInt } from "node:crypto";
import { countCodesOnHost, forgetLinkHost, setLinkHostForAll } from "@/modules/codes/server";
import { serviceSupabase } from "@/modules/core/server";
import { can, limitOf } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { removeLinkHost } from "@/modules/redirect/server";
import { hasPermission, type AccountContext } from "@/modules/workspaces/server";
import { parseHostname, type CustomDomain, type DomainError, type DomainsView } from "../domain/domain.ts";
import { advanceDomain } from "./checks.ts";
import { deleteCustomHostname, findHostname } from "./cloudflare.ts";
import { customDomainsEnabled, targetFor } from "./config.ts";
import { DOMAIN_COLUMNS, domainsTable, readDomain, type DomainRow } from "./store.ts";

export type DomainResult<T = object> = ({ ok: true } & T) | { ok: false; error: DomainError };
const fail = (error: DomainError) => ({ ok: false as const, error });

const TOKEN_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
const newToken = () => Array.from({ length: 16 }, () => TOKEN_CHARS[randomInt(TOKEN_CHARS.length)]).join("");

async function rowsOf(accountId: string): Promise<DomainRow[]> {
  const { data, error } = await domainsTable()
    .select(DOMAIN_COLUMNS)
    .eq("account_id", accountId)
    .order("created_at")
    .order("id")
    .returns<DomainRow[]>();
  if (error) throw new Error(`list domains failed: ${error.message}`);
  return data ?? [];
}

export async function listDomains(account: AccountContext): Promise<DomainResult<{ view: DomainsView }>> {
  if (!hasPermission(account, "codes.read")) return fail("notAllowed");
  const entitlements = await getEntitlements(account.accountId);
  const rows = await rowsOf(account.accountId);
  const domains = await Promise.all(
    rows.map(async (row): Promise<CustomDomain> => ({
      id: row.id,
      hostname: row.hostname,
      target: targetFor(row.token),
      status: row.status,
      broken: row.broken,
      codes: row.status === "active" ? await countCodesOnHost(row.hostname) : 0,
    })),
  );
  return {
    ok: true,
    view: {
      included: customDomainsEnabled() && can(entitlements, "custom_domain"),
      editable: hasPermission(account, "domains.manage"),
      limit: limitOf(entitlements, "customDomains"),
      domains,
    },
  };
}

/** Addresses this account may put on a code now. Empty when the plan does not include own domains. */
export async function listActiveHosts(accountId: string): Promise<string[]> {
  if (!customDomainsEnabled()) return [];
  const [entitlements, rows] = await Promise.all([getEntitlements(accountId), rowsOf(accountId)]);
  if (!can(entitlements, "custom_domain")) return [];
  return rows.filter((r) => r.status === "active").map((r) => r.hostname);
}

/** null (back to ltqr.net) is always allowed, on every plan. */
export async function mayUseHost(accountId: string, host: string | null): Promise<boolean> {
  return host === null || (await listActiveHosts(accountId)).includes(host);
}

async function manageGate(account: AccountContext): Promise<DomainResult<{ limit: number }>> {
  if (!hasPermission(account, "domains.manage")) return fail("notAllowed");
  const entitlements = await getEntitlements(account.accountId);
  if (!customDomainsEnabled() || !can(entitlements, "custom_domain")) return fail("notIncluded");
  return { ok: true, limit: limitOf(entitlements, "customDomains") };
}

export async function addDomain(account: AccountContext, input: unknown): Promise<DomainResult> {
  const gate = await manageGate(account);
  if (!gate.ok) return gate;
  const host = parseHostname(input);
  if (!host.ok) return host;
  const { data, error } = await serviceSupabase().rpc("create_custom_domain", {
    p_account: account.accountId,
    p_hostname: host.hostname,
    p_token: newToken(),
    p_limit: gate.limit,
  });
  if (error) {
    console.error("[domains] add failed", error.message);
    return fail("failed");
  }
  return data === "created" ? { ok: true } : fail(data as DomainError);
}

/** The customer pressed "Check now". */
export async function checkDomain(account: AccountContext, id: unknown): Promise<DomainResult> {
  const gate = await manageGate(account);
  if (!gate.ok) return gate;
  try {
    const row = await readDomain(account.accountId, id);
    if (!row) return fail("notFound");
    return (await advanceDomain(row)) === "taken" ? fail("taken") : { ok: true };
  } catch (error) {
    console.error("[domains] check failed", error);
    return fail("failed");
  }
}

/** One address for all working codes of the account: an active domain, or null for ltqr.net. */
export async function setDomainForAll(account: AccountContext, id: unknown): Promise<DomainResult<{ changed: number }>> {
  if (!hasPermission(account, "domains.manage")) return fail("notAllowed");
  try {
    let host: string | null = null;
    if (id !== null) {
      const gate = await manageGate(account);
      if (!gate.ok) return gate;
      const row = await readDomain(account.accountId, id);
      if (!row) return fail("notFound");
      if (row.status !== "active" || row.broken) return fail("notActive");
      host = row.hostname;
    }
    return { ok: true, changed: await setLinkHostForAll(account.accountId, host) };
  } catch (error) {
    console.error("[domains] use for all failed", error);
    return fail("failed");
  }
}

/**
 * Disconnects a domain. Refused while any code shows it, so nobody turns off printed codes by
 * accident; works on every plan. ltqr.net keeps opening all codes.
 */
export async function removeDomain(account: AccountContext, id: unknown): Promise<DomainResult> {
  if (!hasPermission(account, "domains.manage")) return fail("notAllowed");
  try {
    const row = await readDomain(account.accountId, id);
    if (!row) return fail("notFound");
    if (row.status !== "waiting_dns") {
      if ((await countCodesOnHost(row.hostname)) > 0) return fail("inUse");
      const cfId = row.cf_hostname_id ?? (await findHostname(row.hostname));
      if (cfId) await deleteCustomHostname(cfId);
      if (!(await removeLinkHost(row.hostname))) return fail("failed");
      await forgetLinkHost(row.hostname);
    }
    const { error } = await domainsTable().delete().eq("account_id", account.accountId).eq("id", row.id);
    return error ? fail("failed") : { ok: true };
  } catch (error) {
    console.error("[domains] remove failed", error);
    return fail("failed");
  }
}
