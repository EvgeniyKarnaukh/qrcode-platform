"use server";

import { supportEmail } from "@/modules/core/server";

/**
 * Gives the support address to someone who pressed the button. It runs only on a POST, which
 * crawlers and AI fetchers that read pages do not send, so the address is in no page or script.
 */
export async function revealSupportEmail(): Promise<string> {
  return supportEmail();
}
