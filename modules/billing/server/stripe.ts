import "server-only";
import Stripe from "stripe";
import { requireEnv } from "@/modules/core/server";

let client: Stripe | undefined;

export function stripe(): Stripe {
  client ??= new Stripe(requireEnv("STRIPE_SECRET_KEY"), { appInfo: { name: "lifetimeqrcode" } });
  return client;
}

export const isLiveMode = () => (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_");
