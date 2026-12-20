import en from "./en.ts";

/** Until the i18n module lands this namespace is English only; it then becomes defineMessages(en, {}). */
export type LandingMessages = typeof en;
export type LandingSlug = keyof typeof en.pages;
export type { LandingContent, LandingSection } from "./en.ts";
export default en;
