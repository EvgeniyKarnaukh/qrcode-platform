import { handleStripeEvent, verifyStripeEvent } from "@/modules/billing/server";
import { alertOps } from "@/modules/core/server";
import { includedCodesPerMonth } from "@/modules/entitlements/server";

/** Stripe → us. Signature is checked; handling is idempotent, so retries are safe. */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("missing signature", { status: 400 });

  let event;
  try {
    event = verifyStripeEvent(await request.text(), signature);
  } catch {
    return new Response("bad signature", { status: 400 });
  }

  try {
    await handleStripeEvent(event, {
      siteOrigin: new URL(request.url).origin,
      // Entitlements owns the plan limits; billing only asks how many codes a paid month adds.
      includedCodesPerMonth,
    });
  } catch (error) {
    console.error(`[stripe] ${event.type} ${event.id} failed`, error);
    // Stripe retries for 3 days; a person should know at once, but once per event, not per retry:
    // only attempts within 15 minutes of the event alert (runbook: "Payments").
    if (Date.now() / 1000 - event.created < 15 * 60) await alertOps(
      `Stripe webhook failed: ${event.type}`,
      `Event ${event.id} (${event.type}) failed and Stripe will retry it.\n${error instanceof Error ? error.message : String(error)}\nRunbook: docs/runbook.md#payments`,
    );
    return new Response("retry later", { status: 500 });
  }
  return Response.json({ received: true });
}
