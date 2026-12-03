import "server-only";
import Stripe from "stripe";
import { optionalEnv, requireEnv } from "@/modules/core/server";

let client: Stripe | undefined;

export function stripe(): Stripe {
  client ??= new Stripe(requireEnv("STRIPE_SECRET_KEY"), { appInfo: { name: "lifetimeqrcode" }, ...testApiTarget() });
  return client;
}

export const isLiveMode = () => (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_");

/**
 * End-to-end tests point Stripe at a local fake (e2e/fake-stripe.mjs) with STRIPE_API_BASE.
 * Ignored with a live key, so production can never be redirected.
 */
function testApiTarget(): { host?: string; port?: number; protocol?: "http" | "https" } {
  const base = optionalEnv("STRIPE_API_BASE");
  if (!base || isLiveMode()) return {};
  const url = new URL(base);
  return { host: url.hostname, port: Number(url.port) || undefined, protocol: url.protocol === "http:" ? "http" : "https" };
}
