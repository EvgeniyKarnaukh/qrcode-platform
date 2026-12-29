export const CHANNELS = {
  google_ads: ["google", "cpc"], chatgpt_ads: ["chatgpt", "cpc"],
  facebook: ["facebook", "social"], instagram: ["instagram", "social"],
  tiktok: ["tiktok", "social"], linkedin: ["linkedin", "social"],
  email: ["email", "email"], print: ["print", "offline"], partner: ["partner", "referral"], other: ["other", "referral"],
} as const;
export type Channel = keyof typeof CHANNELS;
export type ShareInput = { name: string; channel: Channel; path: string; campaign: string };

export function shareInput(name: unknown, channel: unknown, path: unknown): ShareInput | null {
  if (typeof name !== "string" || typeof channel !== "string" || typeof path !== "string" || !Object.hasOwn(CHANNELS, channel)) return null;
  name = name.trim();
  if (typeof name !== "string" || name.length < 1 || name.length > 100 || path.length > 120 || !/^\/([a-z0-9-]+\/)*[a-z0-9-]*$/.test(path)) return null;
  if (/^\/(?:[a-z]{2}\/)?(?:admin|dashboard|login|qr|api|auth|invite|transfer|cancel|digest|booking|form-privacy)(?:\/|$)/.test(path)) return null;
  const campaign = name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "campaign";
  return { name, channel: channel as Channel, path, campaign };
}

export function shareUrl(input: ShareInput): string {
  const [source, medium] = CHANNELS[input.channel];
  return "https://lifetimeqrcode.com" + input.path + "?" + new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: input.campaign });
}
