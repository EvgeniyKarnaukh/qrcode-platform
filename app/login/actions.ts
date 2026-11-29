"use server";

import { sendSignInLink } from "@/modules/auth/server";
import { requestOrigin, safeNextPath } from "../_lib/origin";

export interface LoginState {
  sentTo?: string;
  error?: string;
  email?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function requestSignInLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { error: "Check the email address, like anna@yourcafe.com", email };
  const next = safeNextPath(form.get("next"));
  const callback = `${await requestOrigin()}/auth/callback?next=${encodeURIComponent(next)}`;
  const result = await sendSignInLink(email, callback);
  if (!result.ok) {
    console.error("[login] sign-in link failed", result.error);
    return { error: "We could not send the link right now. Please try again in a minute.", email };
  }
  return { sentTo: email };
}
