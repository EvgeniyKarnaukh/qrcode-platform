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
}

const yesterday = (now: Date) => new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);

/**
 * Daily cron: for each enabled endpoint of an account that still has the API, posts
 * `scans.daily` with yesterday's scans per code (UTC). Sent once per day per endpoint
 * (`last_sent_day`); an endpoint failing WEBHOOK_MAX_FAILURES days in a row is switched off.
 */
export async function runDailyWebhooks(now = new Date()): Promise<WebhookRunResult> {
  const day = yesterday(now);
  const result: WebhookRunResult = { endpoints: 0, delivered: 0, failed: 0, disabled: 0, skipped: 0 };
  const { data, error } = await serviceSupabase()
    .from("webhook_endpoints")
    .select("id, account_id, url, secret, enabled, consecutive_failures, last_delivery_at, last_status, last_sent_day, created_at")
    .eq("enabled", true)
    .or(`last_sent_day.is.null,last_sent_day.lt.${day}`)
    .limit(500)
    .returns<EndpointRow[]>();
  if (error) throw new Error(`read webhooks failed: ${error.message}`);
  for (const endpoint of data ?? []) {
    result.endpoints++;
    const entitlements = await getEntitlements(endpoint.account_id);
    if (!can(entitlements, "api")) {
      result.skipped++;
      continue;
    }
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
            short_link: shortLinkFor(siteOrigin(), code.slug),
            name: code.name,
            client_id: code.clientId,
            scans: totals.get(code.id) ?? 0,
          }))
          .sort((a, b) => b.scans - a.scans),
      },
    };
    const status = await deliver(endpoint, event);
    const ok = status >= 200 && status < 300;
    const failures = ok ? 0 : endpoint.consecutive_failures + 1;
    const disable = failures >= WEBHOOK_MAX_FAILURES;
    await serviceSupabase()
      .from("webhook_endpoints")
      .update({
        last_delivery_at: now.toISOString(),
        last_status: status,
        last_sent_day: day,
        consecutive_failures: failures,
        ...(disable ? { enabled: false } : {}),
      })
      .eq("id", endpoint.id);
    if (ok) result.delivered++;
    else result.failed++;
    if (disable) result.disabled++;
  }
  return result;
}
