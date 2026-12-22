import { defineMessages, type Messages } from "@/modules/i18n";
import en from "./en.ts";

export type LandingMessages = Messages<typeof en>;
export type LandingSlug = keyof typeof en.pages;
export type LandingContent = LandingMessages["pages"][LandingSlug];
export type { LandingSection } from "./en.ts";
export default defineMessages(en, { de: () => import("./de.ts"), fr: () => import("./fr.ts"), es: () => import("./es.ts"), it: () => import("./it.ts"), pt: () => import("./pt.ts"), nl: () => import("./nl.ts"), pl: () => import("./pl.ts"), uk: () => import("./uk.ts"), tr: () => import("./tr.ts") });
