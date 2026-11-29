"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { isPackSku } from "@/modules/billing";
import { startPackCheckout } from "@/modules/billing/server";
import { requestOrigin } from "../_lib/origin";

export interface PackState {
  error?: string;
}

export async function buyPack(_prev: PackState, form: FormData): Promise<PackState> {
  const sku = form.get("sku");
  if (!isPackSku(sku)) return { error: "Choose a pack." };
  let url: string;
  try {
    url = await startPackCheckout({ sku, siteOrigin: await requestOrigin(), user: await getCurrentUser() });
  } catch (error) {
    console.error("[packs] checkout failed", error);
    return { error: "We could not open the payment page. Please try again in a minute." };
  }
  redirect(url);
}
