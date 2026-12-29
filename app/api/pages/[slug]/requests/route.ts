import {createHash} from "node:crypto";
import {after} from "next/server";
import {localeFromAcceptLanguage,isLocale} from "@/modules/i18n";
import {formScript,renderPage,successMarkup,emptyRequest,escapeText,type RequestFields} from "@/modules/pages";
import {submitRequest,deliverRequest,pageOrigin} from "@/modules/pages/server";
import messages from "@/messages/page";
const headers={"Access-Control-Allow-Origin":"*","Cache-Control":"no-store","X-Robots-Tag":"noindex","Referrer-Policy":"no-referrer"};
export async function OPTIONS(){return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Accept"}});}
export async function POST(request:Request,{params}:RouteContext<"/api/pages/[slug]/requests">){
 const slug=(await params).slug.toLowerCase(),origin=pageOrigin();
 const json=request.headers.get("accept")==="application/json";
 let lang=localeFromAcceptLanguage(request.headers.get("accept-language")),t=await messages.load(lang);
 let fields:RequestFields={...emptyRequest};
 const fail=(status:number)=>json?Response.json({ok:false,error:t.form.failed},{status,headers}):new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'"><title>${escapeText(t.form.failed)}</title></head><body><main><h1>${escapeText(t.form.failed)}</h1>${Object.values(fields).filter(Boolean).map(v=>`<p>${escapeText(v)}</p>`).join("")}<a href="${escapeText(origin+"/qr/"+slug)}">${escapeText(t.form.back)}</a></main></body></html>`,{status,headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
 if(!/^[a-z0-9-]{1,48}$/.test(slug)||!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded"))return fail(400);
 try{
  const reader=request.body?.getReader();let size=0;const chunks:Uint8Array[]=[];
  if(reader)for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();return fail(413);}chunks.push(value);}
  const body=new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
  const l=body.get("lang");if(l&&isLocale(l)){lang=l;t=await messages.load(lang);}
  fields={...emptyRequest};for(const k of Object.keys(fields) as (keyof typeof fields)[])fields[k]=body.get(k)??"";
  const result=await submitRequest(slug,fields,body.get("stamp")??"",body.get("website")??"",lang,request.headers.get("x-vercel-forwarded-for")?.split(",")[0]??"unknown");
  if(!result)return fail(409);
  if(result.id)after(()=>deliverRequest(result.id!));
  const back=origin+"/qr/"+slug,success={fields:result.fields,back};
  if(json)return Response.json(result.issue?{ok:false,error:t.form[result.issue],stamp:result.form.stamp}:{ok:true,html:successMarkup(t,result.content.name,result.fields,back)},{status:result.issue==="tooMany"?429:result.issue?400:200,headers});
  const html=renderPage({content:result.content,messages:t,lang,slug,origin,now:new Date(),branded:false,form:result.issue?{...result.form,fields:result.fields,issue:result.issue}:null,success:result.issue?undefined:success}).html;
  return new Response(html,{status:result.issue==="tooMany"?429:result.issue?400:200,headers:{...headers,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":`default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${createHash("sha256").update(formScript).digest("base64")}'; img-src ${origin}; connect-src ${origin}; form-action ${origin}; base-uri 'none'; frame-ancestors 'none'`}});
 }catch{return fail(503);}
}
