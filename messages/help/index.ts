import { defineMessages } from "@/modules/i18n";
import en from "./en.ts";

export type HelpSlug = keyof typeof en.articles;
export const HELP_SLUGS = Object.keys(en.articles) as HelpSlug[];

export function isHelpSlug(slug: string): slug is HelpSlug {
  return Object.hasOwn(en.articles, slug);
}

export default defineMessages(en, { de: () => import("./de.ts"), fr: () => import("./fr.ts"), es: () => import("./es.ts"), it: () => import("./it.ts"), pt: () => import("./pt.ts"), nl: () => import("./nl.ts"), pl: () => import("./pl.ts"), uk: () => import("./uk.ts"), tr: () => import("./tr.ts") });
