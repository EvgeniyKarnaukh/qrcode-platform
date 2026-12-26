import "server-only";
import { serviceSupabase } from "@/modules/core/server";
import type { Locale } from "@/modules/i18n";
import { getUserEmails } from "@/modules/auth/server";
import { getCodeById, shortLinkFor, shortLinkPartsFor, transferCodeOwnership } from "@/modules/codes/server";
import { expiresAt, isExpired, isTokenShaped, normalizeEmail, TRANSFER_TTL_DAYS } from "../domain/roles.ts";
import { fail, hasPermission, isUuid, type AccountContext, type WorkspaceResult } from "./context.ts";
import { sendTransferEmail, siteUrl } from "./emails.ts";
import { hashToken, newToken } from "./tokens.ts";

interface TransferRow {
  id: string;
  code_id: string;
  from_account_id: string | null;
  to_email: string;
  status: "pending" | "accepted" | "canceled";
  expires_at: string;
  created_at: string;
}
const TRANSFER_COLUMNS = "id, code_id, from_account_id, to_email, status, expires_at, created_at";

export interface OpenTransfer {
  id: string;
  codeId: string;
  toEmail: string;
  expiresAt: string;
  createdAt: string;
}

/**
 * Offers one code to another person for good (for example an agency handing a client
 * their code). Only the account owner can do this: it gives away a paid asset. A new offer
 * for the same code replaces the open one. The code keeps working throughout.
 */
export async function startTransfer(
  context: AccountContext,
  /** `locale`: language of the email, the page the owner sends it from. */
  input: { codeId: string; toEmail: unknown; locale: Locale },
): Promise<WorkspaceResult<{ transfer: OpenTransfer }>> {
  if (!hasPermission(context, "codes.transfer")) return fail("notAllowed");
  const toEmail = normalizeEmail(input.toEmail);
  if (!toEmail) return fail("badEmail");
  if (toEmail === normalizeEmail(context.email)) return fail("selfInvite");

  const code = isUuid(input.codeId) ? await getCodeById(input.codeId) : null;
  if (!code || code.ownerId !== context.accountId || (code.status !== "active" && code.status !== "archived")) {
    return fail("codeNotTransferable");
  }

  const db = serviceSupabase();
  await db.from("code_transfers").update({ status: "canceled" }).eq("code_id", code.id).eq("status", "pending");
  const { token, hash } = newToken();
  const { data, error } = await db
    .from("code_transfers")
    .insert({
      code_id: code.id,
      from_account_id: context.accountId,
      to_email: toEmail,
      token_hash: hash,
      expires_at: expiresAt(new Date(), TRANSFER_TTL_DAYS).toISOString(),
    })
    .select(TRANSFER_COLUMNS)
    .single<TransferRow>();
  if (error || !data) {
    console.error("[workspaces] start transfer failed", error?.message);
    return fail("failed");
  }
  try {
    await sendTransferEmail({ locale: input.locale, to: toEmail, sender: context.email, shortLink: shortLinkFor(siteUrl(), code), token });
  } catch (sendError) {
    console.error("[workspaces] transfer email failed", sendError);
  }
  return { ok: true, transfer: toOpen(data) };
}

const toOpen = (row: TransferRow): OpenTransfer => ({
  id: row.id,
  codeId: row.code_id,
  toEmail: row.to_email,
  expiresAt: row.expires_at,
  createdAt: row.created_at,
});

/** Open offers of this account, newest first. */
export async function listOpenTransfers(context: AccountContext): Promise<OpenTransfer[]> {
  if (!hasPermission(context, "codes.transfer")) return [];
  const { data, error } = await serviceSupabase()
    .from("code_transfers")
    .select(TRANSFER_COLUMNS)
    .eq("from_account_id", context.accountId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .returns<TransferRow[]>();
  if (error) throw new Error(`list transfers failed: ${error.message}`);
  const now = new Date();
  return (data ?? []).filter((r) => !isExpired(r.expires_at, now)).map(toOpen);
}

export async function cancelTransfer(context: AccountContext, transferId: string): Promise<WorkspaceResult> {
  if (!hasPermission(context, "codes.transfer")) return fail("notAllowed");
  if (!isUuid(transferId)) return fail("notFound");
  const { data, error } = await serviceSupabase()
    .from("code_transfers")
    .update({ status: "canceled" })
    .eq("id", transferId)
    .eq("from_account_id", context.accountId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (error) return fail("failed");
  return data ? { ok: true } : fail("notFound");
}

async function openTransferByToken(token: unknown): Promise<TransferRow | null> {
  if (!isTokenShaped(token)) return null;
  const { data } = await serviceSupabase()
    .from("code_transfers")
    .select(TRANSFER_COLUMNS)
    .eq("token_hash", hashToken(token))
    .eq("status", "pending")
    .maybeSingle<TransferRow>();
  if (!data || isExpired(data.expires_at, new Date())) return null;
  return data;
}

export type TransferOfferView =
  | { state: "invalid" }
  | { state: "open"; toEmail: string; senderEmail: string; shortLink: string; name: string | null; qrText: string; style: unknown };

/** What the transfer page shows. The destination is not shown: it is the sender's business. */
export async function getTransferOffer(token: unknown): Promise<TransferOfferView> {
  const row = await openTransferByToken(token);
  if (!row || !row.from_account_id) return { state: "invalid" };
  const code = await getCodeById(row.code_id);
  if (!code || code.ownerId !== row.from_account_id) return { state: "invalid" };
  const emails = await getUserEmails([row.from_account_id]);
  const { link, qrText } = shortLinkPartsFor(siteUrl(), code);
  return {
    state: "open",
    toEmail: row.to_email,
    senderEmail: emails.get(row.from_account_id) ?? "",
    shortLink: link,
    qrText,
    style: code.style,
    name: code.name,
  };
}

export type AcceptTransferResult =
  | { ok: true; codeId: string }
  | { ok: false; error: "invalid" | "wrongEmail" | "failed"; email?: string };

/**
 * Takes the code. Only the person signed in with the offered email can accept; the code
 * must still belong to the sender and still work. The link works once.
 */
export async function acceptTransfer(
  user: { id: string; email: string; emailConfirmed?: boolean },
  token: unknown,
): Promise<AcceptTransferResult> {
  const row = await openTransferByToken(token);
  if (!row || !row.from_account_id) return { ok: false, error: "invalid" };
  // An address nobody proved they own (sign-up without confirmation) never matches.
  if (!user.emailConfirmed || row.to_email !== normalizeEmail(user.email)) return { ok: false, error: "wrongEmail", email: row.to_email };
  if (row.from_account_id === user.id) return { ok: false, error: "invalid" };

  const db = serviceSupabase();
  // Claim the offer first, so two clicks cannot both move the code.
  const { data: claimed, error: claimError } = await db
    .from("code_transfers")
    .update({ status: "accepted", accepted_by: user.id, accepted_at: new Date().toISOString() })
    .eq("id", row.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (claimError) return { ok: false, error: "failed" };
  if (!claimed) return { ok: false, error: "invalid" };

  try {
    const moved = await transferCodeOwnership(row.code_id, row.from_account_id, user.id);
    if (moved) return { ok: true, codeId: moved.id };
  } catch (moveError) {
    console.error("[workspaces] transfer move failed", moveError);
  }
  // The code changed meanwhile (moved, blocked, refunded): undo the claim honestly.
  await db.from("code_transfers").update({ status: "canceled", accepted_by: null, accepted_at: null }).eq("id", row.id);
  return { ok: false, error: "invalid" };
}
