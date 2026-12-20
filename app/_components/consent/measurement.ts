"use client";

import { CONSENT_COOKIE, DENIED, googleConsent, parseConsent, purchaseKey, type Consent } from "@/modules/consent";

type Command = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Command;
  }
}

export function readChoice(): Consent | null {
  const value = document.cookie.split("; ").find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(value?.slice(CONSENT_COOKIE.length + 1));
}

const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
const labels = {
  begin_checkout: process.env.NEXT_PUBLIC_GOOGLE_ADS_CHECKOUT_LABEL,
  purchase: process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL,
  sign_up: process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_LABEL,
};

export function applyGoogleChoice(choice: Consent = DENIED) {
  if (!/^AW-\d+$/.test(adsId)) return;
  if (!window.gtag && !choice.advertising) return;
  if (!window.gtag) {
    window.dataLayer = window.dataLayer ?? [];
    // Google’s bootstrap uses an arguments object.
    // eslint-disable-next-line prefer-rest-params
    window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("consent", "default", googleConsent(DENIED));
  }
  window.gtag("consent", "update", googleConsent(choice));
  if (choice.advertising && !document.getElementById("ltqr-google-ads")) {
    window.gtag("js", new Date());
    window.gtag("config", adsId, { send_page_view: false });
    const script = document.createElement("script");
    script.id = "ltqr-google-ads";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(adsId)}`;
    document.head.appendChild(script);
  }
}

export function measure(event: keyof typeof labels, data: Record<string, unknown> = {}) {
  const choice = readChoice();
  if (!choice?.advertising || !/^AW-\d+$/.test(adsId)) return false;
  applyGoogleChoice(choice);
  window.gtag?.("event", event, data);
  const label = labels[event];
  if (label) window.gtag?.("event", "conversion", { ...data, send_to: `${adsId}/${label}` });
  return true;
}

export function measurePurchase(sessionId: string, value: number) {
  const key = purchaseKey(sessionId);
  if (!key || !Number.isFinite(value) || value < 0) return;
  try {
    if (localStorage.getItem(key)) return;
    if (measure("purchase", { transaction_id: sessionId, value, currency: "EUR" })) localStorage.setItem(key, "1");
  } catch {
    // Storage can be disabled. Google also deduplicates by transaction_id.
  }
}
