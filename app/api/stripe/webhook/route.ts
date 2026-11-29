import { handleStripeEvent, verifyStripeEvent } from "@/modules/billing/server";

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
    await handleStripeEvent(event, { siteOrigin: new URL(request.url).origin });
  } catch (error) {
    console.error(`[stripe] ${event.type} ${event.id} failed`, error);
    return new Response("retry later", { status: 500 });
  }
  return Response.json({ received: true });
}
