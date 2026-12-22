import { optionalEnv } from "./env.ts";

/**
 * Where customers write for support, refunds, privacy requests and abuse reports.
 *
 * This repository is public and address harvesters read public repositories, so the live address is
 * never written here: it comes from SUPPORT_EMAIL. The fallback is the old company mailbox, which is
 * already public, so a missing variable can never lose a customer's message.
 *
 * Only for emails we send and for the "Show email address" action. Never render it into a page,
 * JSON-LD or a client component: see app/_components/support-email.
 */
export function supportEmail(): string {
  return optionalEnv("SUPPORT_EMAIL")?.trim() || "admin@axo.ie";
}
