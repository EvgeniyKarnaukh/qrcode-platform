/**
 * waiting_dns: we have not seen the customer's CNAME record yet.
 * issuing: the record is right; Cloudflare is making the certificate.
 * active: a real HTTPS request to the domain reached our redirect Worker.
 */
export type DomainStatus = "waiting_dns" | "issuing" | "active";

export interface CustomDomain {
  id: string;
  hostname: string;
  /** What the customer's CNAME record must point to. */
  target: string;
  status: DomainStatus;
  /** Was active, and the last checks failed: printed codes with this address may not open. */
  broken: boolean;
  /** Codes whose picture shows this domain now. */
  codes: number;
}

export type DomainError =
  | "signedOut"
  | "notAllowed"
  | "notIncluded"
  | "badHostname"
  | "needsSubdomain"
  | "ourDomain"
  | "limit"
  | "exists"
  | "taken"
  | "notFound"
  | "notActive"
  | "inUse"
  | "failed";

export interface DomainsView {
  /** The plan includes own domains now. Connected domains work either way. */
  included: boolean;
  editable: boolean;
  limit: number;
  domains: CustomDomain[];
}

/** A longer address makes a denser picture that is harder to scan in small print. */
export const HOSTNAME_MAX = 60;

const OURS = ["ltqr.net", "lifetimeqrcode.com", "qrcodeforfree.com", "vercel.app", "workers.dev"];
const LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;

/** Reads what people paste: capitals, https://, a path or a dot at the end are fine. */
export function parseHostname(
  input: unknown,
): { ok: true; hostname: string } | { ok: false; error: "badHostname" | "needsSubdomain" | "ourDomain" } {
  const bad = { ok: false as const, error: "badHostname" as const };
  if (typeof input !== "string" || input.length > 300) return bad;
  const text = input.trim();
  if (!text || /[\s@]/.test(text)) return bad;
  let hostname: string;
  try {
    // URL also turns international names (кафе.example) into their xn-- form.
    hostname = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return bad;
  }
  const labels = hostname.split(".");
  if (hostname.length > HOSTNAME_MAX || labels.length < 2 || !labels.every((l) => LABEL.test(l)) || /^\d+$/.test(labels.at(-1)!)) return bad;
  if (OURS.some((own) => hostname === own || hostname.endsWith(`.${own}`))) return { ok: false, error: "ourDomain" };
  // A CNAME record cannot stand on brand.com itself, so we need go.brand.com.
  if (labels.length < 3) return { ok: false, error: "needsSubdomain" };
  return { ok: true, hostname };
}

/** True when a DNS-over-HTTPS answer says `hostname` is a CNAME to `target`; null when DNS gave no usable answer. */
export function cnamePointsTo(answer: unknown, hostname: string, target: string): boolean | null {
  if (typeof answer !== "object" || answer === null) return null;
  const { Status, Answer } = answer as { Status?: unknown; Answer?: unknown };
  // 0 = found, 3 = the name does not exist. Anything else is DNS trouble, not an answer.
  if (Status !== 0 && Status !== 3) return null;
  if (!Array.isArray(Answer)) return false;
  const clean = (value: unknown) => String(value ?? "").toLowerCase().replace(/\.$/, "");
  return Answer.some((r) => r?.type === 5 && clean(r.name) === hostname && clean(r.data) === target);
}
