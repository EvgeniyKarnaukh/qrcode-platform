import en from "./en.ts";

/** Until the i18n module lands this namespace is English only; it then becomes defineMessages(en, {}). */
export type GeneratorMessages = typeof en;
export default en;
