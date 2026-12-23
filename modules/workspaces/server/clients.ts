import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import { can, hasRoomFor } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { countCodesByClient, updateOwnedCode } from "@/modules/codes/server";
import { normalizeClientName, normalizeEmail } from "../domain/roles.ts";
import { fail, hasPermission, isUuid, type AccountContext, type WorkspaceResult } from "./context.ts";

interface ClientRow {
  id: string;
  name: string;
  contact_email: string | null;
  archived_at: string | null;
  created_at: string;
}
const CLIENT_COLUMNS = "id, name, contact_email, archived_at, created_at";

export interface Client {
  id: string;
  name: string;
  contactEmail: string | null;
  archived: boolean;
  createdAt: string;
  codeCount: number;
}

async function activeClientCount(accountId: string): Promise<number> {
  const { count, error } = await serviceSupabase()
    .from("clients")
    .select("id", { count: "exact", head: true })
    .eq("account_id", accountId)
    .is("archived_at", null);
  if (error) throw new Error(`count clients failed: ${error.message}`);
  return count ?? 0;
}

/** The account's clients with how many codes each has. Archived ones only when asked. */
export async function listClients(
  context: AccountContext,
  options: { includeArchived?: boolean } = {},
): Promise<WorkspaceResult<{ clients: Client[]; limit: number; included: boolean }>> {
  if (!hasPermission(context, "codes.read")) return fail("notAllowed");
  let query = serviceSupabase().from("clients").select(CLIENT_COLUMNS).eq("account_id", context.accountId);
  if (!options.includeArchived) query = query.is("archived_at", null);
  const [{ data, error }, counts, entitlements] = await Promise.all([
    query.order("name", { ascending: true }).returns<ClientRow[]>(),
    countCodesByClient(context.accountId),
    getEntitlements(context.accountId),
  ]);
  if (error) return fail("failed");
  return {
    ok: true,
    limit: entitlements.limits.clientWorkspaces,
    included: can(entitlements, "client_workspaces"),
    clients: (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      contactEmail: row.contact_email,
      archived: row.archived_at !== null,
      createdAt: row.created_at,
      codeCount: counts.get(row.id) ?? 0,
    })),
  };
}

/** One client of this account, or null (also for another account's client). */
export async function getClient(context: AccountContext, clientId: string): Promise<Client | null> {
  if (!hasPermission(context, "codes.read") || !isUuid(clientId)) return null;
  const { data } = await serviceSupabase()
    .from("clients")
    .select(CLIENT_COLUMNS)
    .eq("id", clientId)
    .eq("account_id", context.accountId)
    .maybeSingle<ClientRow>();
  if (!data) return null;
  const counts = await countCodesByClient(context.accountId);
  return {
    id: data.id,
    name: data.name,
    contactEmail: data.contact_email,
    archived: data.archived_at !== null,
    createdAt: data.created_at,
    codeCount: counts.get(data.id) ?? 0,
  };
}

/**
 * Is there room for one more client? With `taken`, the slot was just taken and is part of the count:
 * two requests at once can both see the last free slot before, but whoever counts last sees both.
 */
async function clientRoom(context: AccountContext, taken = false): Promise<"ok" | "noClientPlan" | "clientsFull"> {
  const entitlements = await getEntitlements(context.accountId);
  if (!can(entitlements, "client_workspaces")) return "noClientPlan";
  const used = (await activeClientCount(context.accountId)) - (taken ? 1 : 0);
  return hasRoomFor(entitlements, "clientWorkspaces", used) ? "ok" : "clientsFull";
}

export async function createClient(
  context: AccountContext,
  input: { name: unknown; contactEmail?: unknown },
): Promise<WorkspaceResult<{ clientId: string }>> {
  if (!hasPermission(context, "clients.manage")) return fail("notAllowed");
  const name = normalizeClientName(input.name);
  if (!name) return fail("badName");
  const rawEmail = typeof input.contactEmail === "string" ? input.contactEmail.trim() : "";
  const contactEmail = rawEmail ? normalizeEmail(rawEmail) : null;
  if (rawEmail && !contactEmail) return fail("badEmail");
  const room = await clientRoom(context);
  if (room !== "ok") return fail(room);
  const { data, error } = await serviceSupabase()
    .from("clients")
    .insert({ account_id: context.accountId, name, contact_email: contactEmail })
    .select("id")
    .single<{ id: string }>();
  if (error || !data) return fail("failed");
  const stillRoom = await clientRoom(context, true);
  if (stillRoom !== "ok") {
    const undo = await serviceSupabase().from("clients").delete().eq("id", data.id);
    return fail(undo.error ? "failed" : stillRoom);
  }
  return { ok: true, clientId: data.id };
}

export async function updateClient(
  context: AccountContext,
  clientId: string,
  input: { name: unknown; contactEmail?: unknown },
): Promise<WorkspaceResult> {
  if (!hasPermission(context, "clients.manage")) return fail("notAllowed");
  if (!isUuid(clientId)) return fail("notFound");
  const name = normalizeClientName(input.name);
  if (!name) return fail("badName");
  const rawEmail = typeof input.contactEmail === "string" ? input.contactEmail.trim() : "";
  const contactEmail = rawEmail ? normalizeEmail(rawEmail) : null;
  if (rawEmail && !contactEmail) return fail("badEmail");
  const { data, error } = await serviceSupabase()
    .from("clients")
    .update({ name, contact_email: contactEmail })
    .eq("id", clientId)
    .eq("account_id", context.accountId)
    .select("id")
    .maybeSingle();
  if (error) return fail("failed");
  return data ? { ok: true } : fail("notFound");
}

/**
 * Archiving frees a client slot and hides the client; its codes stay in the account with
 * their label and keep working. Bringing a client back needs a free slot.
 */
export async function setClientArchived(context: AccountContext, clientId: string, archived: boolean): Promise<WorkspaceResult> {
  if (!hasPermission(context, "clients.manage")) return fail("notAllowed");
  if (!isUuid(clientId)) return fail("notFound");
  if (!archived) {
    const client = await getClient(context, clientId);
    if (!client) return fail("notFound");
    // Already active: it holds a slot, and nothing below may take that away.
    if (!client.archived) return { ok: true };
    const room = await clientRoom(context);
    if (room !== "ok") return fail(room);
  }
  const setArchived = (at: string | null) =>
    serviceSupabase()
      .from("clients")
      .update({ archived_at: at })
      .eq("id", clientId)
      .eq("account_id", context.accountId)
      .select("id")
      .maybeSingle();
  const { data, error } = await setArchived(archived ? new Date().toISOString() : null);
  if (error) return fail("failed");
  if (!data) return fail("notFound");
  const stillRoom = archived ? "ok" : await clientRoom(context, true);
  if (stillRoom !== "ok") {
    const undo = await setArchived(new Date().toISOString());
    return fail(undo.error ? "failed" : stillRoom);
  }
  return { ok: true };
}

/**
 * Puts a code under a client of the same account, or takes it out (`null`). Taking a code
 * out always works, even without the plan, so nobody is stuck with a label.
 */
export async function assignCodeToClient(
  context: AccountContext,
  codeId: string,
  clientId: string | null,
): Promise<WorkspaceResult> {
  if (!hasPermission(context, "codes.edit")) return fail("notAllowed");
  if (!isUuid(codeId)) return fail("notFound");
  if (clientId !== null) {
    const entitlements = await getEntitlements(context.accountId);
    if (!can(entitlements, "client_workspaces")) return fail("noClientPlan");
    const client = await getClient(context, clientId);
    if (!client || client.archived) return fail("notFound");
  }
  const updated = await updateOwnedCode(context.accountId, codeId, { client_id: clientId });
  return updated ? { ok: true } : fail("notFound");
}
