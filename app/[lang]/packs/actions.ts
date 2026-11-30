"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { isPackSku } from "@/modules/billing";
import { startPackCheckout } from "@/modules/billing/server";
import { requestOrigin } from "@/app/_lib/origin";

/** Errors are codes; the button shows the text in the visitor's language (messages/packs). */
export type PackError = "bad-sku" | "checkout-failed";

export interface PackState {
  error?: PackError;
}

export async function buyPack(_prev: PackState, form: FormData): Promise<PackState> {
  const sku = form.get("sku");
  if (!isPackSku(sku)) return { error: "bad-sku" };
  let url: string;
  try {
    url = await startPackCheckout({ sku, siteOrigin: await requestOrigin(), user: await getCurrentUser() });
  } catch (error) {
    console.error("[packs] checkout failed", error);
    return { error: "checkout-failed" };
  }
  redirect(url);
}
