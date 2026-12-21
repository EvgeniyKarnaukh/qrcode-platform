import type { HostedContent } from "@/modules/codes";
import { EMPTY_INPUT, type GeneratorInput, type Kind } from "@/app/_components/generator/kinds";

/** Turns a stored hosted-page code back into the generator's form fields, for editing (ADR 0012). */
export function inputFromHosted(content: HostedContent): { kind: Exclude<Kind, "website">; input: GeneratorInput; summary: string } {
  const input: GeneratorInput = structuredClone(EMPTY_INPUT);
  switch (content.type) {
    case "text":
      input.text = content.text;
      return { kind: "text", input, summary: content.text.slice(0, 120) };
    case "wifi":
      input.wifi = { ssid: content.ssid, password: content.password, security: content.security, hidden: content.hidden };
      return { kind: "wifi", input, summary: `Wi-Fi: ${content.ssid}` };
    case "vcard": {
      const { firstName, lastName, phone, email, company, website } = content;
      input.contact = { firstName, lastName, phone, email, company, website };
      return { kind: "contact", input, summary: [firstName, lastName].filter(Boolean).join(" ") || company || email || phone };
    }
    case "email":
      input.email = { to: content.to, subject: content.subject, body: content.body };
      return { kind: "email", input, summary: content.to };
    case "phone":
      input.phone = { phone: content.phone };
      return { kind: "phone", input, summary: content.phone };
    case "sms":
      input.sms = { phone: content.phone, message: content.message };
      return { kind: "sms", input, summary: `SMS ${content.phone}` };
    case "whatsapp": {
      const url = new URL(content.href);
      input.whatsapp = { phone: `+${url.pathname.replace(/\D/g, "")}`, message: url.searchParams.get("text") ?? "" };
      return { kind: "whatsapp", input, summary: `WhatsApp ${input.whatsapp.phone}` };
    }
    case "location": {
      const [latitude = "", longitude = ""] = (new URL(content.href).searchParams.get("query") ?? "").split(",");
      input.location = { latitude, longitude };
      return { kind: "location", input, summary: `${latitude}, ${longitude}` };
    }
  }
}
