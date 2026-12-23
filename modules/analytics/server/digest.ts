import "server-only";
import emailMessages from "@/messages/emails";
import digestMessages from "@/messages/weekly-digest";
import { getUserLanguage } from "@/modules/auth/server";
import { listCodesForOwner, shortLinkFor } from "@/modules/codes/server";
import { serviceSupabase, supportEmail } from "@/modules/core/server";
import { isEmailConfigured, sendEmail } from "@/modules/notifications/server";
import { buildDigest, lastFullWeek, type DigestContent, type DigestWeek } from "../domain/digest.ts";
import { renderDigest, type DigestLanguage } from "../domain/digest-email.ts";
import { dailyRows } from "./stats.ts";
import { markDigestSent, unsubscribeToken } from "./settings.ts";

export interface DigestRunResult {
  week: string;
  recipients: number;
  sent: number;
  skipped: number;
  failed: number;
  configured: boolean;
}

/**
 * Sends last week's digest to every owner whose codes were scanned in the last
 * two weeks and who has not turned it off. Safe to run twice for the same week:
 * owners already marked for that week are skipped, and Resend drops a repeated
 * idempotency key.
 */
export async function sendWeeklyDigests(siteOrigin: string, now = new Date()): Promise<DigestRunResult> {
  const week = lastFullWeek(now);
  const result: DigestRunResult = { week: week.week, recipients: 0, sent: 0, skipped: 0, failed: 0, configured: isEmailConfigured() };
  if (!result.configured) return result;

  const { data: raw, error } = await serviceSupabase().rpc("analytics_digest_recipients", {
    p_since: week.previousFrom,
    p_week: week.week,
  });
  const data = raw as { user_id: string; email: string }[] | null;
  if (error) throw new Error(`digest recipients failed: ${error.message}`);
  result.recipients = data?.length ?? 0;

  for (const r of data ?? []) {
    try {
      const content = await digestFor(r.user_id, week, siteOrigin);
      if (content.total === 0 && content.previousTotal === 0) {
        result.skipped++;
        continue;
      }
      const email = renderDigest(content, week, siteOrigin, r.user_id, unsubscribeToken(r.user_id), supportEmail(), await digestLanguage(r.user_id));
      const sent = await sendEmail({ to: r.email, ...email, replyTo: supportEmail(), idempotencyKey: `digest-${week.week}-${r.user_id}` });
      // sendEmail throws when Resend rejects the email (caught below).
      if (sent.state === "sent") {
        await markDigestSent(r.user_id, week.week);
        result.sent++;
      } else {
        console.error(`[analytics] digest to ${r.user_id} skipped: ${sent.reason}`);
        result.failed++;
      }
    } catch (e) {
      console.error(`[analytics] digest for ${r.user_id} failed`, e);
      result.failed++;
    }
  }
  return result;
}

async function digestLanguage(userId: string): Promise<DigestLanguage> {
  const locale = await getUserLanguage(userId);
  const [copy, common] = await Promise.all([digestMessages.load(locale), emailMessages.load(locale)]);
  return { locale, copy, common };
}

async function digestFor(userId: string, week: DigestWeek, siteOrigin: string): Promise<DigestContent> {
  const codes = (await listCodesForOwner(userId)).filter((c) => c.status === "active" || c.status === "archived");
  const rows = await dailyRows(codes.map((c) => c.id), week.previousFrom, week.to);
  const current = new Map<string, number>();
  const previous = new Map<string, number>();
  for (const row of rows) {
    const map = row.day >= week.from ? current : previous;
    map.set(row.codeId, (map.get(row.codeId) ?? 0) + row.scans);
  }
  return buildDigest(
    codes.map((c) => ({
      name: c.name ?? c.slug,
      link: shortLinkFor(siteOrigin, c.slug),
      scans: current.get(c.id) ?? 0,
      previous: previous.get(c.id) ?? 0,
    })),
  );
}
