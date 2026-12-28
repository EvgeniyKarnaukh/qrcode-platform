import "server-only";
import { reviewCandidates } from "@/modules/billing/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { isEmailConfigured, sendEmail } from "@/modules/notifications/server";
import { askWindow, emailHash, monthlyLimit, monthStart, trustpilotTrigger } from "../domain/invitation.ts";

/** Our private Trustpilot address. While it is empty nobody is asked, and checkout shows no question. */
const trustpilotAddress = () => optionalEnv("TRUSTPILOT_AFS_EMAIL");

/** Read when the payment pages are built: turning the switch on needs a redeploy. */
export const reviewsEnabled = () => Boolean(trustpilotAddress());

export interface ReviewRunResult {
  ok: boolean;
  enabled: boolean;
  sent: number;
  failed: number;
  /** Customers left for a later day because the month's limit is used up. */
  waiting: number;
}

/**
 * Daily job: tells Trustpilot about customers who paid a week ago. Everyone who was shown the question
 * and did not decline is asked once, whatever happened to the purchase. Safe to run twice: the email's
 * hash is saved before sending.
 */
export async function sendReviewInvitations(now = new Date()): Promise<ReviewRunResult> {
  const result: ReviewRunResult = { ok: true, enabled: false, sent: 0, failed: 0, waiting: 0 };
  const address = trustpilotAddress();
  if (!address || !isEmailConfigured()) return result;
  result.enabled = true;

  const db = serviceSupabase();
  const { from, to } = askWindow(now);
  const customers = await reviewCandidates(from, to);
  if (customers.length === 0) return result;

  const asked = await db.from("review_invitations").select("email_hash, created_at").gte("created_at", from).returns<{ email_hash: string; created_at: string }[]>();
  if (asked.error) throw new Error(`load review invitations failed: ${asked.error.message}`);
  const start = Date.parse(monthStart(now));
  let left = monthlyLimit(optionalEnv("TRUSTPILOT_MONTHLY_LIMIT")) - (asked.data ?? []).filter((row) => Date.parse(row.created_at) >= start).length;

  for (const customer of customers) {
    const hash = emailHash(customer.email);
    if (asked.data?.some((row) => row.email_hash === hash)) continue;
    if (left <= 0) {
      result.waiting++;
      continue;
    }
    const claim = await db.from("review_invitations").insert({ email_hash: hash, created_at: now.toISOString() });
    if (claim.error?.code === "23505") continue; // asked before this window, or by a run at the same time
    if (claim.error) throw new Error(`save review invitation failed: ${claim.error.message}`);
    try {
      await sendEmail({
        to: address,
        ...trustpilotTrigger(customer),
        idempotencyKey: `review-${customer.reference}`,
        tags: { type: "review" },
      });
      result.sent++;
      left--;
    } catch (error) {
      console.error(`[reviews] invitation for purchase ${customer.reference} failed`, error);
      result.failed++;
      // After a timeout the email may have left: better to lose one invitation than to ask twice.
      if (error instanceof Error && error.name === "TimeoutError") {
        left--;
        continue;
      }
      const undo = await db.from("review_invitations").delete().eq("email_hash", hash);
      if (undo.error) console.error("[reviews] claim not released", undo.error.message);
    }
  }
  result.ok = result.failed === 0;
  if (result.waiting > 0) console.warn(`[reviews] monthly limit reached, ${result.waiting} customers wait`);
  return result;
}
