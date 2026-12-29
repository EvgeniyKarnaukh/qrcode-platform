import "server-only";
import { ART, parsePage, type PageContent } from "@/modules/pages";
import { MAX_CONTENT_LENGTH } from "@/modules/codes";
import type { ContentType } from "@/modules/redirect";
import { screenDestination } from "@/modules/safety/server";
import { EMPTY_INPUT, getOutcome, isKind, type GeneratorInput, type Issue, type Kind } from "@/app/_components/generator/kinds";

/** Content type stored for each generator kind ("contact" is a vCard). */
export const CONTENT_TYPE_OF: Record<Exclude<Kind, "website">, ContentType> = {
  wifi: "wifi",
  contact: "vcard",
  whatsapp: "whatsapp",
  text: "text",
  email: "email",
  phone: "phone",
  sms: "sms",
  location: "location",
};

export type DynamicContent =
  | { kind: "website" }
  | { kind: "page"; ok: true; contentType: "page"; destination: string; page: PageContent }
  | { kind: "page"; ok: false; issue: "empty" | "too-long" }
  | { kind: Exclude<Kind, "website">; ok: true; contentType: ContentType; destination: string }
  | { kind: Exclude<Kind, "website">; ok: false; issue: Issue | "empty" | "too-long" | "unsafe" };

/** Copies only known string/boolean fields of one kind, so the JSON from the form can add nothing else. */
function readInput(kind: Exclude<Kind, "website">, raw: unknown): GeneratorInput {
  const input: GeneratorInput = structuredClone(EMPTY_INPUT);
  if (typeof raw !== "object" || raw === null) return input;
  const source = (raw as Record<string, unknown>)[kind];
  if (kind === "text") {
    input.text = typeof source === "string" ? source.slice(0, MAX_CONTENT_LENGTH + 1) : "";
    return input;
  }
  if (typeof source !== "object" || source === null) return input;
  const target = input[kind] as unknown as Record<string, unknown>;
  for (const key of Object.keys(target)) {
    const value = (source as Record<string, unknown>)[key];
    if (typeof value === typeof target[key]) target[key] = typeof value === "string" ? value.slice(0, 1000) : value;
  }
  if (kind === "wifi") {
    const security = input.wifi.security as string;
    input.wifi.security = security === "WEP" || security === "nopass" ? security : "WPA";
    input.wifi.hidden = input.wifi.hidden === true;
  }
  return input;
}

/**
 * Reads `kind` and `content` (JSON of the generator fields) from a create or edit form and
 * builds the text stored for a hosted-page code with the same builders as the free
 * generator (ADR 0012). A website link inside a contact card is checked like any link.
 */
export async function dynamicContentFromForm(form: FormData, check: "create" | "edit", codeId: string | null = null): Promise<DynamicContent> {
  const kind = form.get("kind");
  if (kind !== "page" && (!isKind(kind) || kind === "website")) return { kind: "website" };
  let raw: unknown = null;
  try {
    raw = JSON.parse(String(form.get("content") ?? "null"));
  } catch {
    raw = null;
  }
  if (kind === "page") {
    const r=raw as Partial<PageContent>|null;
    if (!r || typeof r.name!=="string" || !r.name.trim()) return {kind,ok:false,issue:"empty"};
    if (Array.from(r.name).length>60 || (typeof r.text==="string" && Array.from(r.text).length>200)) return {kind,ok:false,issue:"too-long"};
    const art=r.cover?.kind==="art"&&Object.hasOwn(ART,r.cover.id)?ART[r.cover.id]:ART.plain;
    return {kind,ok:true,contentType:"page",destination:"",page:parsePage({name:r.name,text:r.text,cover:{kind:"art",id:art.id},color:art.color})};
  }
  const input = readInput(kind, raw);
  const outcome = getOutcome(kind, input);
  if (!("text" in outcome)) return { kind, ok: false, issue: outcome.issue ?? "empty" };
  if (outcome.text.length > MAX_CONTENT_LENGTH) return { kind, ok: false, issue: "too-long" };
  if (kind === "contact" && input.contact.website.trim()) {
    const site = input.contact.website.trim();
    const url = /^https?:\/\//i.test(site) ? site : `https://${site}`;
    if (!(await screenDestination(url, check, codeId)).allowed) return { kind, ok: false, issue: "unsafe" };
  }
  return { kind, ok: true, contentType: CONTENT_TYPE_OF[kind], destination: outcome.text };
}
