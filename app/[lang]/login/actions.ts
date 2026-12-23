"use server";

import { sendSignInLink } from "@/modules/auth/server";
import { actionLocale } from "@/app/_lib/action-locale";
import { requestOrigin, safeNextPath } from "@/app/_lib/origin";

/** Errors are codes; the form shows the text in the visitor's language (messages/login). */
export type LoginError = "invalid-email" | "send-failed";

export interface LoginState {
  sentTo?: string;
  error?: LoginError;
  email?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function requestSignInLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { error: "invalid-email", email };
  const next = safeNextPath(form.get("next"));
  const callback = `${await requestOrigin()}/auth/callback?next=${encodeURIComponent(next)}`;
  const result = await sendSignInLink(email, callback, await actionLocale());
  if (!result.ok) {
    console.error("[login] sign-in link failed", result.error);
    return { error: "send-failed", email };
  }
  return { sentTo: email };
}
