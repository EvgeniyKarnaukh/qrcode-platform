import { defineMessages, type Messages } from "@/modules/i18n";
import en from "./en.ts";
export type ConsentMessages = Messages<typeof en>;
export default defineMessages(en, {
  de: () => import("./de.ts").then((m) => m.default),
  fr: () => import("./fr.ts").then((m) => m.default),
  es: () => import("./es.ts").then((m) => m.default),
});
