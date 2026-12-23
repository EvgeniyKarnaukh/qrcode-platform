import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { scanTotalsOnDay } from "@/modules/analytics/server";
import { getOwnedCodes, shortLinkFor } from "@/modules/codes/server";
import { optionalEnv, serviceSupabase } from "@/modules/core/server";
import { can } from "@/modules/entitlements";
import { getEntitlements } from "@/modules/entitlements/server";
import { hasPermission, type AccountContext } from "@/modules/workspaces/server";
import {
  MAX_WEBHOOKS_PER_ACCOUNT,
  signatureHeader,
  signedPayload,
  missedDays,
  WEBHOOK_MAX_FAILURES,
  webhookUrlIssue,
} from "../domain/api.ts";

const siteOrigin = () => optionalEnv("SITE_URL") ?? "https://lifetimeqrcode.com";

export interface WebhookSummary {
  id: string;
  url: string;
  enabled: boolean;
  consecutiveFailures: number;
  lastDeliveryAt: string | null;
  lastStatus: number | null;
  createdAt: string;
}

export type WebhookError = "notAllowed" | "noApiPlan" | "badUrl" | "httpsOnly" | "privateHost" | "tooMany" | "notFound" | "failed";
export type WebhookResult<T = object> = ({ ok: true } & T) | { ok: false; error: WebhookError };

interface EndpointRow {
  id: string;
  account_id: string;
  url: string;
  secret: string;
  enabled: boolean;
  consecutive_failures: number;
  last_delivery_at: string | null;
  last_status: number | null;
  last_sent_day: string | null;
  created_at: string;
}
const SUMMARY_COLUMNS = "id, url, enabled, consecutive_failures, last_delivery_at, last_status, created_at";
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const toSummary = (r: Omit<EndpointRow, "secret" | "account_id" | "last_sent_day">): WebhookSummary => ({
  id: r.id,
  url: r.url,
  enabled: r.enabled,
  consecutiveFailures: r.consecutive_failures,
  lastDeliveryAt: r.last_delivery_at,
  lastStatus: r.last_status,
  createdAt: r.created_at,
});

export async function listWebhooks(context: AccountContext): Promise<WebhookSummary[]> {
  if (!hasPermission(context, "api.manage")) return [];
  const { data, error } = await serviceSupabase()
    .from("webhook_endpoints")
    .select(SUMMARY_COLUMNS)
    .eq("account_id", context.accountId)
    .order("created_at", { ascending: true })
    .returns<EndpointRow[]>();
  if (error) throw new Error(`list webhooks failed: ${error.message}`);
  return (data ?? []).map(toSummary);
}

/** Adds an endpoint. The signing secret is returned once. */
export async function createWebhook(context: AccountContext, url: unknown): Promise<WebhookResult<{ secret: string; webhook: WebhookSummary }>> {
  if (!hasPermission(context, "api.manage")) return { ok: false, error: "notAllowed" };
  const issue = webhookUrlIssue(url);
  if (issue) return { ok: false, error: issue === "https-only" ? "httpsOnly" : issue === "private-host" ? "privateHost" : "badUrl" };
  const entitlements = await getEntitlements(context.accountId);
  if (!can(entitlements, "api")) return { ok: false, error: "noApiPlan" };
  if ((await listWebhooks(context)).length >= MAX_WEBHOOKS_PER_ACCOUNT) return { ok: false, error: "tooMany" };
  const secret = `whsec_${randomBytes(24).toString("base64url")}`;
  const { data, error } = await serviceSupabase()
    .from("webhook_endpoints")
    .insert({ account_id: context.accountId, url: new URL(String(url).trim()).toString(), secret, created_by: context.userId })
    .select(SUMMARY_COLUMNS)
    .single<EndpointRow>();
  if (error || !data) return { ok: false, error: "failed" };
  // Two requests at once can both see the last free place. Whoever counts last sees both, so the limit holds.
  if ((await listWebhooks(context)).length > MAX_WEBHOOKS_PER_ACCOUNT) {
    const undo = await serviceSupabase().from("webhook_endpoints").delete().eq("id", data.id);
    return { ok: false, error: undo.error ? "failed" : "tooMany" };
  }
  return { ok: true, secret, webhook: toSummary(data) };
}

export async function deleteWebhook(context: AccountContext, id: string): Promise<WebhookResult> {
  if (!hasPermission(context, "api.manage")) return { ok: false, error: "notAllowed" };
  if (!isUuid(id)) return { ok: false, error: "notFound" };
  const { data, error } = await serviceSupabase()
    .from("webhook_endpoints")
    .delete()
    .eq("id", id)
    .eq("account_id", context.accountId)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "failed" };
  return data ? { ok: true } : { ok: false, error: "notFound" };
}

/** Turns a switched-off endpoint on again and resets its failure count. */
export async function enableWebhook(context: AccountContext, id: string): Promise<WebhookResult> {
  if (!hasPermission(context, "api.manage")) return { ok: false, error: "notAllowed" };
  if (!isUuid(id)) return { ok: false, error: "notFound" };
  const { data, error } = await serviceSupabase()
    .from("webhook_endpoints")
    .update({ enabled: true, consecutive_failures: 0 })
    .eq("id", id)
    .eq("account_id", context.accountId)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "failed" };
  return data ? { ok: true } : { ok: false, error: "notFound" };
}

/** Signs and posts one event. Never follows redirects; 10 s timeout; 2xx = delivered. */
export async function deliver(endpoint: { url: string; secret: string }, event: object): Promise<number> {
  const body = JSON.stringify(event);
  const timestamp = Math.floor(Date.now() / 1000);
  const mac = createHmac("sha256", endpoint.secret).update(signedPayload(timestamp, body)).digest("hex");
  try {
    const response = await fetch(endpoint.url, {
      method: "POST",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "LifetimeQRCode-Webhooks/1",
        "Ltqr-Signature": signatureHeader(timestamp, mac),
      },
      body,
    });
    return response.status;
  } catch {
    return 0;
  }
}

/** Sends a test event now (dashboard "Send test"). */
export async function sendTestWebhook(context: AccountContext, id: string): Promise<WebhookResult<{ status: number }>> {
  if (!hasPermission(context, "api.manage")) return { ok: false, error: "notAllowed" };
  if (!can(await getEntitlements(context.accountId), "api")) return { ok: false, error: "noApiPlan" };
  if (!isUuid(id)) return { ok: false, error: "notFound" };
  const { data } = await serviceSupabase()
    .from("webhook_endpoints")
    .select("url, secret")
    .eq("id", id)
    .eq("account_id", context.accountId)
    .maybeSingle<{ url: string; secret: string }>();
  if (!data) return { ok: false, error: "notFound" };
  const status = await deliver(data, {
    id: `evt_test_${randomBytes(8).toString("hex")}`,
    object: "event",
    type: "ping",
    created: new Date().toISOString(),
    data: {},
  });
  return { ok: true, status };
}

export interface WebhookRunResult {
  endpoints: number;
  delivered: number;
  failed: number;
  disabled: number;
  skipped: number;
  errors: number;
}

const yesterday = (now: Date) => new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);

/**
 * Daily cron: for each enabled endpoint of an account that still has the API, posts one
 * `scans.daily` event per UTC day not sent yet (yesterday, plus up to a week of missed days).
 * Each day is claimed in the database before sending, so overlapping runs never send it twice.
 * An endpoint failing WEBHOOK_MAX_FAILURES days in a row is switched off. One failing account
 * never stops the others.
 */
export async function runDailyWebhooks(now = new Date()): Promise<WebhookRunResult> {
  const lastDay = yesterday(now);
  const result: WebhookRunResult = { endpoints: 0, delivered: 0, failed: 0, disabled: 0, skipped: 0, errors: 0 };
  const { data, error } = await serviceSupabase()
    .from("webhook_endpoints")
    .select("id, account_id, url, secret, enabled, consecutive_failures, last_delivery_at, last_status, last_sent_day, created_at")
    .eq("enabled", true)
    .or(`last_sent_day.is.null,last_sent_day.lt.${lastDay}`)
    .order("last_sent_day", { ascending: true, nullsFirst: true })
    .order("id", { ascending: true })
    .limit(500)
    .returns<EndpointRow[]>();
  if (error) throw new Error(`read webhooks failed: ${error.message}`);
  const endpoints = data ?? [];
  const CONCURRENCY = 8;
  for (let i = 0; i < endpoints.length; i += CONCURRENCY) {
    await Promise.all(
      endpoints.slice(i, i + CONCURRENCY).map(async (endpoint) => {
        result.endpoints++;
        try {
          await sendMissedDays(endpoint, lastDay, now, result);
        } catch (sendError) {
          result.errors++;
          console.error(`[api] webhook ${endpoint.id} failed`, sendError);
        }
      }),
    );
  }
  return result;
}

async function sendMissedDays(endpoint: EndpointRow, lastDay: string, now: Date, result: WebhookRunResult) {
  const entitlements = await getEntitlements(endpoint.account_id);
  if (!can(entitlements, "api")) {
    result.skipped++;
    return;
  }
  let failures = endpoint.consecutive_failures;
  let previous = endpoint.last_sent_day;
  for (const day of missedDays(endpoint.last_sent_day, lastDay)) {
    // Claim the day: only one run moves last_sent_day forward from `previous`.
    const claim = serviceSupabase().from("webhook_endpoints").update({ last_sent_day: day }).eq("id", endpoint.id).eq("enabled", true);
    const { data: claimed } = await (previous === null ? claim.is("last_sent_day", null) : claim.eq("last_sent_day", previous))
      .select("id")
      .maybeSingle();
    if (!claimed) return;
    previous = day;

    const totals = await scanTotalsOnDay(endpoint.account_id, day);
    const codes = await getOwnedCodes(endpoint.account_id, [...totals.keys()]);
    const event = {
      id: `evt_${endpoint.id.slice(0, 8)}_${day}`,
      object: "event",
      type: "scans.daily",
      created: now.toISOString(),
      data: {
        day,
        timezone: "UTC",
        total: [...totals.values()].reduce((a, b) => a + b, 0),
        codes: codes
          .map((code) => ({
            id: code.id,
            short_link: shortLinkFor(siteOrigin(), code),
            name: code.name,
            client_id: code.clientId,
            scans: totals.get(code.id) ?? 0,
          }))
          .sort((a, b) => b.scans - a.scans),
      },
    };
    const status = await deliver(endpoint, event);
    const ok = status >= 200 && status < 300;
    failures = ok ? 0 : failures + 1;
    const disable = failures >= WEBHOOK_MAX_FAILURES;
    await serviceSupabase()
      .from("webhook_endpoints")
      .update({
        last_delivery_at: new Date().toISOString(),
        last_status: status,
        consecutive_failures: failures,
        ...(disable ? { enabled: false } : {}),
      })
      .eq("id", endpoint.id);
    if (ok) result.delivered++;
    else result.failed++;
    if (disable) {
      result.disabled++;
      return;
    }
  }
}
