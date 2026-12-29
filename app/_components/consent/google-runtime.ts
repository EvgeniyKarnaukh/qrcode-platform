"use client";

import { DENIED, googleConsent, isPrivatePath, measuredLocation, purchaseKey, type Consent } from "@/modules/consent";
import { SKUS, SUBSCRIPTION_PRICES, isPackSku, isSubscriptionPlan, isBillingPeriod } from "@/modules/billing";
import { readChoice } from "./measurement";

type Command = (...args: unknown[]) => void;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Command }
}

const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const labels = {
  begin_checkout: process.env.NEXT_PUBLIC_GOOGLE_ADS_CHECKOUT_LABEL,
  purchase: process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL,
  sign_up: process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_LABEL,
};
const configured = new Set<string>();
let scheduled = false;
let pendingSignup = false;
let lastPage = "";
let previousLocation = "";
let currentLocation = "";
function destinations(choice: Consent) {
  return [
    ...(choice.analytics && /^G-[A-Z0-9]+$/.test(gaId) ? [gaId] : []),
    ...(choice.advertising && /^AW-\d+$/.test(adsId) ? [adsId] : []),
  ];
}

function setPage() {
  const privatePage = isPrivatePath(location.pathname);
  const url = measuredLocation(location.href);
  if (currentLocation !== url) { previousLocation = currentLocation || measuredLocation(document.referrer); currentLocation = url; }
  window.gtag?.("set", {
    page_location: measuredLocation(location.href),
    page_referrer: privatePage ? location.origin + "/" : previousLocation,
    page_title: privatePage ? "Lifetime QR Code" : document.title,
  });
}
export function applyGoogleChoice(choice: Consent = DENIED) {
  const ids = destinations(choice);
  if (!window.gtag && !ids.length) return;
  if (!window.gtag && isPrivatePath(location.pathname)) return;
  if (!window.gtag) {
    window.dataLayer = window.dataLayer ?? [];
    // Google’s bootstrap uses an arguments object.
    // eslint-disable-next-line prefer-rest-params
    window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("consent", "default", googleConsent(DENIED));
    window.gtag("js", new Date());
    document.addEventListener("submit", checkoutSubmitted, true);
  }
  window.gtag("consent", "update", googleConsent(choice));
  window.gtag("set", { ads_data_redaction: true, allow_google_signals: choice.advertising, allow_ad_personalization_signals: choice.advertising });
  setPage();
  for (const id of ids) {
    if (configured.has(id)) continue;
    configured.add(id);
    window.gtag("config", id, { send_page_view: false, cookie_expires: 15552000, cookie_flags: "SameSite=Lax;Secure", allow_google_signals: choice.advertising, allow_ad_personalization_signals: choice.advertising });
  }
  if (ids.length && !scheduled && !document.getElementById("ltqr-google-ads")) {
    scheduled = true;
    const load = () => {
      scheduled = false;
      const active = destinations(readChoice() ?? DENIED);
      if (!active.length || isPrivatePath(location.pathname)) return;
      const script = document.createElement("script");
      script.id = "ltqr-google-ads";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(active[0])}`;
      document.head.appendChild(script);
    };
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(load, { timeout: 2000 });
    else setTimeout(load, 0);
  }
}

export function pageChanged() {
  const choice = readChoice();
  if (!choice) return;
  applyGoogleChoice(choice);
  const current = measuredLocation(location.href);
  if (isPrivatePath(location.pathname)) { lastPage = ""; return; }
  if (lastPage === current) return;
  if (measure("page_view")) lastPage = current;
  if (pendingSignup && measure("sign_up", { method: "email" })) pendingSignup = false;
}

export function signupCompleted() {
  pendingSignup = !measure("sign_up", { method: "email" });
}

function checkoutSubmitted(event: Event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.querySelector('[name="consent"]:checked')) return;
  const path = location.pathname.replace(/^\/[a-z]{2}(?=\/)/, "");
  const data = new FormData(form);
  measureCheckout(path, data.get("sku"), data.get("plan"), data.get("period"));
}

function measureCheckout(path: string, sku: unknown, plan: unknown, period: unknown) {
  const item = path === "/create" ? "permanent_single" : path === "/packs" && isPackSku(sku) ? sku :
    path === "/pricing" && isSubscriptionPlan(plan) && isBillingPeriod(period) ? plan + "_" + period : null;
  const price = item === "permanent_single" ? SKUS.permanent_single.amount :
    isPackSku(sku) ? SKUS[sku].amount :
    isSubscriptionPlan(plan) && isBillingPeriod(period) ? SUBSCRIPTION_PRICES[plan][period].amount : null;
  if (item && price !== null) measure("begin_checkout", { currency: "EUR", value: price / 100, items: [{ item_id: item, quantity: 1, price: price / 100 }] });
}

export function measure(event: keyof typeof labels | "page_view" | "file_download", data: Record<string, unknown> = {}) {
  const choice = readChoice();
  if (!choice || isPrivatePath(location.pathname)) return false;
  const ids = destinations(choice);
  if (!ids.length) return false;
  applyGoogleChoice(choice);
  for (const id of ids) window.gtag?.("event", event, { ...data, send_to: id });
  const label = event in labels ? labels[event as keyof typeof labels] : undefined;
  if (label && ids.includes(adsId)) window.gtag?.("event", "conversion", { ...data, send_to: `${adsId}/${label}` });
  return true;
}
export async function measurePurchase(sessionId: string, value: number, item: string) {
  if (!purchaseKey(sessionId) || !Number.isFinite(value) || value < 0 || !readChoice() || !crypto.subtle) return;
  // A checkout session is a bearer reference to the done page; never send it to Google.
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sessionId));
  const transactionId = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
  const key = purchaseKey(transactionId)!;
  try {
    if (localStorage.getItem(key)) return;
    if (measure("purchase", { transaction_id: transactionId, value, currency: "EUR", items: [{ item_id: item, quantity: 1, price: value }] })) localStorage.setItem(key, "1");
  } catch { /* Storage can be disabled. */ }
}
