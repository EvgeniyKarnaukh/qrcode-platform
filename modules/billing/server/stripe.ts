import "server-only";
import Stripe from "stripe";
import { optionalEnv, requireEnv } from "@/modules/core/server";
import { isManagedValue } from "../domain/managed.ts";

let client: Stripe | undefined;

export function stripe(): Stripe {
  client ??= new Stripe(requireEnv("STRIPE_SECRET_KEY"), { appInfo: { name: "lifetimeqrcode" }, ...testApiTarget() });
  return client;
}

export const isLiveMode = () => (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_");

/** Sell new card purchases and plans through Stripe Managed Payments (ADR 0014). Off by default. */
export const isManagedPayments = () => isManagedValue(optionalEnv("STRIPE_MANAGED_PAYMENTS"));

/** Stripe says the object is not there: never existed, or erased with the customer's data. */
export const isMissing = (error: unknown) =>
  error instanceof Stripe.errors.StripeInvalidRequestError && error.code === "resource_missing";

/** Stripe will never accept this request: a made-up or foreign id, not an outage worth a retry. */
export const isBadRequest = (error: unknown) => error instanceof Stripe.errors.StripeInvalidRequestError;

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
