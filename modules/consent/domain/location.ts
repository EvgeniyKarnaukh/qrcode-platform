const PRIVATE = /^\/(?:[a-z]{2}\/)?(?:dashboard|admin|invite|transfer|login|cancel|digest|booking|form-privacy|qr|auth)(?:\/|$)/;
const ALLOWED = /^(utm_(source|medium|campaign|content|term)|gclid|gbraid|wbraid)$/;

export function isPrivatePath(pathname: string): boolean {
  try { return PRIVATE.test(decodeURIComponent(pathname)); } catch { return true; }
}

/** URLs may contain checkout tokens, email, recovery links or other private fields. */
export function measuredLocation(value: string): string {
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return "";
    if (/(^|\.)(stripe\.com|link\.com|supabase\.co|supabase\.com|accounts\.google\.com|login\.microsoftonline\.com)$/.test(url.hostname) || isPrivatePath(url.pathname)) return url.origin + "/";
    const result = new URL(url.origin + url.pathname);
    for (const [key, val] of url.searchParams) {
      if (ALLOWED.test(key) && /^[a-zA-Z0-9._-]{1,120}$/.test(val)) result.searchParams.append(key, val);
    }
    return result.href;
  } catch { return ""; }
}
