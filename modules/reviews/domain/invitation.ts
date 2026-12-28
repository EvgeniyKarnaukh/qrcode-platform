import { createHash } from "node:crypto";

/** Days between the purchase and the question: time to print the code and see it work. */
export const WAIT_DAYS = 7;
/** Older purchases are not asked any more, for example when the switch is turned on late. */
export const MAX_AGE_DAYS = 45;
/** Trustpilot's free plan: more in a calendar month are dropped without a word. */
export const DEFAULT_MONTHLY_LIMIT = 50;

const DAY = 86_400_000;

export interface Customer {
  /** Our id of the purchase, shown to us next to the review. */
  reference: string;
  email: string;
  name: string | null;
}

/** Purchases old enough to ask about, and not too old. */
export const askWindow = (now: Date) => ({
  from: new Date(now.getTime() - MAX_AGE_DAYS * DAY).toISOString(),
  to: new Date(now.getTime() - WAIT_DAYS * DAY).toISOString(),
});

export const monthStart = (now: Date) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();

/** A whole number of invitations per month; anything else means the free plan's limit. */
export function monthlyLimit(value: string | undefined): number {
  return value && /^\d+$/.test(value.trim()) ? Number(value.trim()) : DEFAULT_MONTHLY_LIMIT;
}

export const emailHash = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex");

/**
 * The email to our private Trustpilot address (Automatic Feedback Service). A program reads it, not a
 * person: the script block carries the customer, and Trustpilot then writes to them.
 */
export function trustpilotTrigger(customer: Customer): { subject: string; html: string; text: string } {
  const data = {
    recipientName: customer.name?.trim() || customer.email.split("@")[0],
    recipientEmail: customer.email,
    referenceId: customer.reference,
  };
  // "<" is escaped so that no name can close the script block.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const line = `Review invitation for purchase ${customer.reference}`;
  return {
    subject: line,
    html: `<!doctype html><html><head><script type="application/json+trustpilot">${json}</script></head><body><p>${line}</p></body></html>`,
    text: line,
  };
}
