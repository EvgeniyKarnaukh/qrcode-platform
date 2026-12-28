"use client";

import { CONSENT_COOKIE, DENIED, isPrivatePath, parseConsent, type Consent } from "@/modules/consent";
import { SOURCE_COOKIE, SOURCE_MAX_AGE, parseSource, sourceFrom, updateSource } from "@/modules/marketing";
import type * as Google from "./google-runtime";

function cookie(name: string) {
  return document.cookie.split("; ").find(part => part.startsWith(name + "="))?.slice(name.length + 1);
}
export function readChoice(): Consent | null { return parseConsent(cookie(CONSENT_COOKIE)); }
const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
function hasDestination(choice: Consent) {
  return (choice.analytics && /^G-[A-Z0-9]+$/.test(gaId)) || (choice.advertising && /^AW-\d+$/.test(adsId));
}
let runtime: typeof Google | undefined;
let loading: Promise<typeof Google> | undefined;

/** No Google implementation is downloaded before consent. Source capture, however,
 * is synchronous so even a quick checkout carries the attribution cookie. */
function withGoogle(action: (module: typeof Google) => void) {
  if (runtime) { action(runtime); return; }
  loading ??= import("./google-runtime").then(module => (runtime = module));
  void loading.then(action).catch(() => { loading = undefined; });
}
let landing: { url: string; referrer: string } | undefined;
let captured = false;

export function rememberLanding() {
  if (!captured) landing ??= { url: location.href, referrer: document.referrer };
}

function captureSource() {
  if (captured) return;
  rememberLanding();
  const now = Date.now();
  const previous = parseSource(cookie(SOURCE_COOKIE), now);
  const next = updateSource(previous, sourceFrom(landing!), now);
  if (previous !== next) {
    // The first touch expires 90 days after capture, even if visits change.
    const age = Math.max(1, Math.floor((Date.parse(next.first.at) + SOURCE_MAX_AGE * 1000 - now) / 1000));
    document.cookie = `${SOURCE_COOKIE}=${encodeURIComponent(JSON.stringify(next))}; Path=/; Max-Age=${age}; SameSite=Lax; Secure`;
  }
  captured = true;
  landing = undefined;
}


export function applyGoogleChoice(choice: Consent = DENIED) {
  if (choice.analytics) captureSource();
  else if (readChoice()) landing = undefined;
  if (runtime || loading || (hasDestination(choice) && !isPrivatePath(location.pathname))) {
    withGoogle(module => module.applyGoogleChoice(readChoice() ?? DENIED));
  }
}
export function pageChanged() {
  const choice = readChoice();
  if (!choice) return;
  if (choice.analytics) captureSource();
  if (isPrivatePath(location.pathname) && !runtime && !loading) return;
  if (!hasDestination(choice) && !runtime && !loading) return;
  withGoogle(module => module.pageChanged());
}
export function signupCompleted() {
  const choice = readChoice();
  if (choice && hasDestination(choice)) withGoogle(module => module.signupCompleted());
}
export function measure(event: Parameters<typeof Google.measure>[0], data: Record<string, unknown> = {}) {
  const choice = readChoice();
  if (!choice || !hasDestination(choice) || isPrivatePath(location.pathname)) return false;
  withGoogle(module => { module.measure(event, data); });
  return true;
}
export function clearAnalyticsCookies() {
  for (const entry of document.cookie.split("; ")) {
    const name = entry.split("=")[0];
    if (name === SOURCE_COOKIE || name === "_ga" || name.startsWith("_ga_")) {
      for (const domain of ["", "; Domain=" + location.hostname, "; Domain=lifetimeqrcode.com"]) {
        document.cookie = name + "=; Path=/; Max-Age=0; SameSite=Lax; Secure" + domain;
      }
    }
  }
}
