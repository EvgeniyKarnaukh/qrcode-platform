import "server-only";
import {optionalEnv} from "@/modules/core/server";
import type {Code} from "@/modules/codes/server";
export const pageFormsEnabled=()=>process.env.PAGE_FORMS==="on"&&!!optionalEnv("RESEND_API_KEY");
export const workingPage=(code:Code|null):code is Code & {ownerId:string}=>!!code&&!!code.ownerId&&code.contentType==="page"&&["active","archived"].includes(code.status);
