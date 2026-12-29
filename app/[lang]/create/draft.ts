import { parsePage, type PageContent } from "@/modules/pages";
import { EMPTY_INPUT, isKind, type GeneratorInput, type Kind } from "@/app/_components/generator/kinds";
import { parseQrStyle, type QrStyle } from "@/modules/qr-render";

/**
 * What the buyer typed, kept in this tab only (sessionStorage) while they are on the payment
 * page. Never sent anywhere, and gone when the tab closes. Consent is not kept: it must be
 * given again for a new payment.
 */
export interface CreateDraft {
  kind: Kind | "page";
  page?: PageContent;
  destination: string;
  name: string;
  style?: QrStyle;
  input: GeneratorInput;
}

const KEY = "ltqr-create-draft";

export function saveDraft(form: FormData, input: GeneratorInput): void {
  const text = (name: string) => String(form.get(name) ?? "");
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ kind: text("kind"), destination: text("destination"), name: text("name"), style: text("style"), content:text("content"), input }));
  } catch {
    // Storage full or blocked: the purchase goes on, only the draft is lost.
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked: there is no draft either.
  }
}

/** Read once per page load: a later save must not reset the form that is being submitted. */
let stored: string | null | undefined;

export function readDraft(): string | null {
  if (!new URLSearchParams(location.search).has("canceled")) return null;
  if (stored === undefined) {
    try {
      stored = sessionStorage.getItem(KEY);
    } catch {
      stored = null;
    }
  }
  return stored;
}

export function parseDraft(raw: string | null): CreateDraft | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (value.kind !== "page" && !isKind(value.kind)) return null;
    return {
      kind: value.kind,
      page:value.kind==="page"?parsePage(JSON.parse(value.content??"null")):undefined,
      destination: String(value.destination ?? ""),
      name: String(value.name ?? ""),
      style: value.style ? parseQrStyle(JSON.parse(value.style)) : undefined,
      input: { ...EMPTY_INPUT, ...value.input },
    };
  } catch {
    return null;
  }
}
