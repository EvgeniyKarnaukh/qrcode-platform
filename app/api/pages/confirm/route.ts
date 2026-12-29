import {confirmationInfo,confirmAddress} from "@/modules/pages/server";
import {escapeText as e} from "@/modules/pages";
import {format,localeFromAcceptLanguage} from "@/modules/i18n";
import messages from "@/messages/requests";
async function respond(request:Request,token:string,confirm=false){
 const info=await (confirm?confirmAddress(token):confirmationInfo(token));
 const lang=info?.lang??localeFromAcceptLanguage(request.headers.get("accept-language")),t=(await messages.load(lang)).email;
 const title=info?(confirm?format(t.confirmed,{page:info.page}):format(t.confirmSubject,{page:info.page})):t.confirmOld;
 return new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${e(title)}</title></head><body><main><h1>${e(title)}</h1>${info&&!confirm?`<p>${e(t.confirmText)}</p><form method="post"><input type="hidden" name="token" value="${e(token)}"><button>${e(t.confirmButton)}</button></form>`:""}</main></body></html>`,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex","Content-Security-Policy":"default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
}
export async function GET(request:Request){return respond(request,new URL(request.url).searchParams.get("token")??"");}
export async function POST(request:Request){return respond(request,String((await request.formData()).get("token")??""),true);}
