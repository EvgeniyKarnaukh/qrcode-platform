export const CONSENT_COOKIE = "ltqr_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365;
export type Consent = { analytics: boolean; advertising: boolean };
export const DENIED: Consent = { analytics: false, advertising: false };

export function parseConsent(value: string | undefined): Consent | null {
  if (!value) return null;
  try {
    const data: unknown = JSON.parse(decodeURIComponent(value));
    if (!data || typeof data !== "object" || !("version" in data) || data.version !== 1 ||
      !("analytics" in data) || typeof data.analytics !== "boolean" ||
      !("advertising" in data) || typeof data.advertising !== "boolean") return null;
    return { analytics: data.analytics, advertising: data.advertising };
  } catch {
    return null;
  }
}

export function serializeConsent(consent: Consent): string {
  return encodeURIComponent(JSON.stringify({ version: 1, ...consent }));
}

export function googleConsent(consent: Consent) {
  return {
    ad_storage: consent.advertising ? "granted" : "denied",
    ad_user_data: consent.advertising ? "granted" : "denied",
    ad_personalization: consent.advertising ? "granted" : "denied",
    analytics_storage: consent.analytics ? "granted" : "denied",
  } as const;
}

export function purchaseKey(sessionId: string): string | null {
  return /^[a-zA-Z0-9_]{8,255}$/.test(sessionId) ? `ltqr_purchase_${sessionId}` : null;
}

/**
 * Conversion value in euros from what Stripe says the buyer paid (cents, after discounts).
 * Null when it is not a known euro amount: a wrong value must never be reported as revenue.
 */
export function conversionValue(paid: { total: number | null; currency: string | null }): number | null {
  if (paid.currency?.toLowerCase() !== "eur") return null;
  if (typeof paid.total !== "number" || !Number.isInteger(paid.total) || paid.total < 0) return null;
  return paid.total / 100;
}
