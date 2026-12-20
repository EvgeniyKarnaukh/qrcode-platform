import { defineMessages, type Messages } from "@/modules/i18n";
import en from "./en.ts";

export type CodeStyleMessages = Messages<typeof en>;
export default defineMessages(en, {});
