import { getDestinationIssue, normalizeHttpUrl, type DestinationIssue } from "@/modules/codes";
import {
  buildContactPayload,
  buildEmailPayload,
  buildLocationPayload,
  buildPhonePayload,
  buildSmsPayload,
  buildTextPayload,
  buildWhatsAppPayload,
  buildWifiPayload,
  type ContactInput,
  type EmailInput,
  type LocationInput,
  type PayloadIssue,
  type PayloadResult,
  type PhoneInput,
  type SmsInput,
  type WhatsAppInput,
  type WifiInput,
} from "@/modules/qr-render";

/** Every kind of free static code, in the order the picker shows them. */
export const KINDS = ["website", "wifi", "contact", "whatsapp", "text", "email", "phone", "sms", "location"] as const;
export type Kind = (typeof KINDS)[number];

export function isKind(value: unknown): value is Kind {
  return typeof value === "string" && (KINDS as readonly string[]).includes(value);
}

export interface GeneratorInput {
  url: string;
  wifi: WifiInput;
  contact: ContactInput;
  whatsapp: WhatsAppInput;
  text: string;
  email: EmailInput;
  phone: PhoneInput;
  sms: SmsInput;
  location: LocationInput;
}

export const EMPTY_INPUT: GeneratorInput = {
  url: "",
  wifi: { ssid: "", password: "", security: "WPA", hidden: false },
  contact: { firstName: "", lastName: "", phone: "", email: "", company: "", website: "" },
  whatsapp: { phone: "", message: "" },
  text: "",
  email: { to: "", subject: "", body: "" },
  phone: { phone: "" },
  sms: { phone: "", message: "" },
  location: { latitude: "", longitude: "" },
};

/** Issues that mean "nothing typed yet": never shown as errors. */
const SILENT: ReadonlySet<string> = new Set([
  "empty",
  "ssid-empty",
  "password-empty",
  "contact-empty",
  "text-empty",
  "email-empty",
]);

export type Issue = PayloadIssue | DestinationIssue;
export type Outcome = { text: string } | { issue: Issue | null };

function fromPayload(result: PayloadResult, touched: boolean): Outcome {
  if (result.ok) return { text: result.text };
  return { issue: touched && !SILENT.has(result.issue) ? result.issue : null };
}

const filled = (value: object) => Object.values(value).some((field) => typeof field === "string" && field !== "");

/** The text to encode for this kind, or the issue to show. An untouched form shows no error. */
export function getOutcome(kind: Kind, input: GeneratorInput): Outcome {
  switch (kind) {
    case "website": {
      const issue = getDestinationIssue(input.url, { httpsOnly: false });
      if (issue) return { issue: issue === "empty" ? null : issue };
      return { text: normalizeHttpUrl(input.url) };
    }
    case "wifi":
      return fromPayload(buildWifiPayload(input.wifi), Boolean(input.wifi.ssid || input.wifi.password));
    case "contact":
      return fromPayload(buildContactPayload(input.contact), filled(input.contact));
    case "whatsapp":
      return fromPayload(buildWhatsAppPayload(input.whatsapp), Boolean(input.whatsapp.phone));
    case "text":
      return fromPayload(buildTextPayload(input.text), Boolean(input.text));
    case "email":
      return fromPayload(buildEmailPayload(input.email), filled(input.email));
    case "phone":
      return fromPayload(buildPhonePayload(input.phone), Boolean(input.phone.phone));
    case "sms":
      return fromPayload(buildSmsPayload(input.sms), filled(input.sms));
    case "location":
      return fromPayload(buildLocationPayload(input.location), filled(input.location));
  }
}
