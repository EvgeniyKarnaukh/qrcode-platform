import { buildEmailPayload, buildPhonePayload } from "@/modules/qr-render";
import { format,href, type Locale } from "@/modules/i18n";
import type { PageMessages } from "@/messages/page";
import { ART } from "./art.ts";
import { COLORS, parsePage, type PageContent } from "./content.ts";
import {formMarkup,formCss,formScript,formScriptHash,successMarkup,type RenderForm} from "./form-render.ts";
import type {RequestFields} from "./requests.ts";
import {parseBooking} from "./booking.ts";
import {paymentLink,type PaymentSettings} from "./purpose.ts";
import { openingHours } from "./hours.ts";

const esc = (v:string) => v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const icons = {
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19 19 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3l2 5-2 2a15 15 0 0 0 8 8l2-2z"/>',
  email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  map:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
};
const icon=(name:keyof typeof icons)=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const link=(address:string,label:string,kind:keyof typeof icons,main=false)=>`<a class="button${main?" primary":""}" rel="nofollow noopener"${kind==="calendar"?' data-testid="page-book-link"':""} href="${esc(address)}">${icon(kind)}${esc(label)}</a>`;
export function renderPage({content,messages:t,lang,slug,now,origin,branded,form,booking,payment,success}:{
  content:PageContent; messages:PageMessages; lang:Locale; slug:string; now:Date; origin:string; branded:boolean; form?:RenderForm|null; booking?:import("./booking.ts").BookingSettings|null; payment?:PaymentSettings|null; success?:{fields:RequestFields;back:string};
}):{html:string;scriptHash:string|null} {
  const c=parsePage(content,t.kind);
  const candidate=parseBooking(booking);
  const purpose=c.purpose,settings=purpose?c.purposes?.[purpose]:undefined;
  const book=candidate?.enabled&&(!purpose||purpose==="book")?candidate:null;
  if(purpose&&purpose!=="form"&&!(purpose==="book"&&c.purposes?.book?.show.form))form=null;
  const pay=purpose==="pay"?paymentLink(payment?.url):null;
  const fallback=purpose==="pay"&&!pay||purpose==="book"&&!book&&!form;
  const show=settings?.show??{contact:c.show.contact,hours:c.show.hours,note:!!c.note,button:false};
  const [main,tint]=COLORS[c.color];
  const art=ART[c.cover.kind==="art"?c.cover.id:(Object.values(ART).find(a=>a.color===c.color)?.id??"plain")];
  const photoUrl=(file:string)=>/^[a-f0-9]{64}$/.test(file)?esc(origin+"/api/pages/files/"+file):"";
  const picture=c.cover.kind==="photo"?photoUrl(c.cover.file):"";
  const logo=c.logo.kind==="file"?photoUrl(c.logo.file):"";
  const phone=buildPhonePayload({phone:c.phone});
  const email=buildEmailPayload({to:c.email,subject:"",body:""});
  const contacts=(purpose?(show.contact||fallback):c.show.contact)?[
    phone.ok?link(phone.text,t.call,"phone"):"",
    c.address?link("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.address.toWellFormed()),t.map,"map"):"",
    email.ok?link(email.text,t.email,"email"):"",
  ].filter(Boolean):[];
  const hours=(purpose?(show.hours||fallback):c.show.hours)&&c.hours?openingHours(c.hours,now,lang,t):null;
  const bookButton=book?link(book.mode==="calendar"?origin+"/api/pages/"+encodeURIComponent(slug)+"/book?lang="+lang:book.url,book.label,"calendar",true):"";
  const request=form?formMarkup(form,t,lang,origin,slug,c.name):"";
  const legacyBody=`<h1 data-testid="page-name">${esc(c.name)}</h1>${c.text?`<p class="muted">${esc(c.text)}</p>`:""}${book?link(book.mode==="calendar"?origin+"/api/pages/"+encodeURIComponent(slug)+"/book?lang="+lang:book.url,book.label,"calendar",true):""}${c.button&&c.show.button!==false?link(c.button.url,c.button.label,"link",!book):""}${contacts.length?`<div class="contacts">${contacts.join("")}</div>`:""}${hours?`<section class="hours" data-testid="page-hours">${icon("clock")}<div class="hour-text"><strong>${esc(hours.status)}</strong>${hours.rows.map(r=>`<div class="times"><span>${esc(r.day)}</span><span>${esc(r.time)}</span></div>`).join("")}</div></section>`:""}${form?formMarkup(form,t,lang,origin,slug,c.name):""}${c.note?`<p>${esc(c.note)}</p>`:""}`;
  const extras=`${contacts.length?`<div class="contacts">${contacts.join("")}</div>`:""}${hours?`<section class="hours" data-testid="page-hours">${icon("clock")}<div class="hour-text"><strong>${esc(hours.status)}</strong>${hours.rows.map(r=>`<div class="times"><span>${esc(r.day)}</span><span>${esc(r.time)}</span></div>`).join("")}</div></section>`:""}${show.note&&c.note?`<p>${esc(c.note)}</p>`:""}`;
  const title=fallback?c.name:settings?.title||c.name;
  const heading=`<h1 data-testid="page-name">${esc(title)}</h1>${settings?.title&&title!==c.name&&c.name!==slug?`<p class="muted">${esc(c.name)}${c.text?"\n"+esc(c.text):""}</p>`:c.text?`<p class="muted">${esc(c.text)}</p>`:""}`;
  const retainedButton=(purpose==="form"||purpose==="book")&&show.button&&c.button?link(c.button.url,c.button.label,"link",false):"";
  const news=c.purposes?.news;
  const purposeBody=heading+(purpose==="form"?request+retainedButton:purpose==="book"?bookButton+(request?(book?`<details data-testid="page-book-form"><summary class="button">${esc(t.page.noTime)}</summary>${request}</details>`:request):"")+retainedButton:purpose==="news"?(news?.text?`<p>${esc(news.text)}</p>`:"")+(news?.button?link(news.button.url,news.button.label,"link",true):""):purpose==="pay"&&pay?(c.purposes?.pay?.amount?`<p class="amount" data-testid="page-payment-amount">${esc(c.purposes.pay.amount)}</p>`:"")+`<div data-testid="page-payment">${link(pay.url,t.page.pay,"lock",true)}</div><p class="muted">${esc(format(t.page.payOn,{host:pay.host}))}</p>`:"")+extras;
  const html=`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">${form||success?`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${formScriptHash}'; img-src ${esc(origin)}; connect-src ${esc(origin)}; form-action ${esc(origin)}; base-uri 'none'">`:""}<title>${esc(c.name)}</title><style>
*{box-sizing:border-box}body{margin:0;color:#0b2a3b;background:${tint};font:16px/1.5 system-ui,-apple-system,sans-serif;overflow-wrap:anywhere}main{display:flex;flex-direction:column;background:white;min-height:100vh;overflow:hidden}.cover{height:190px;overflow:hidden;position:relative}.cover img,.logo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.logo img{border-radius:16px}.cover svg{display:block;width:100%;height:100%}.body{flex:1;padding:0 20px 20px;display:flex;flex-direction:column;gap:16px}.logo{position:relative;margin-top:-34px;display:grid;place-items:center;width:68px;height:68px;border:4px solid white;border-radius:20px;background:${main};color:white;font-size:32px;font-weight:700}h1{font-size:1.8125rem;line-height:1.15;letter-spacing:-.02em;margin:0;font-weight:700}p{margin:0;white-space:pre-wrap}.muted{color:#435c69}.button{min-height:48px;display:flex;gap:8px;align-items:center;justify-content:center;text-align:center;padding:10px;border:1px solid transparent;border-radius:12px;color:#0b2a3b;background:${tint};font-weight:600;text-decoration:none}.button svg{flex-shrink:0}.primary{min-height:52px;color:white;background:${main}}.contacts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.contacts a:last-child:nth-child(odd){grid-column:1/-1}.hours{border-block:1px solid #d5e6e3;padding:10px 0;display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:center}.hours>svg{color:${main}}.hour-text{display:grid;gap:2px}.hours strong{font-weight:600}.times{display:flex;gap:5px;flex-wrap:wrap;font-size:.875rem;color:#435c69}footer{margin-top:auto;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;font-size:.8rem;color:#435c69}footer a{color:inherit;min-height:44px;display:inline-flex;align-items:center}a:focus-visible{outline:3px solid ${main};outline-offset:3px}@media(min-width:640px){main{max-width:480px;min-height:0;margin:32px auto;border-radius:24px}}
${form||success?formCss:""}${purpose?".amount{font-size:2rem;font-weight:700}details summary{cursor:pointer;list-style:none}details summary::-webkit-details-marker{display:none}details[open] summary{margin-bottom:12px}summary:focus-visible{outline:3px solid currentColor;outline-offset:3px}":""}</style></head><body><main data-testid="hosted-page">${success?successMarkup(t,c.name,success.fields,success.back):`<div class="cover" data-art="${art.id}" aria-hidden="true">${art.svg}${picture?`<img src="${picture}" alt="" width="1200" height="630" fetchpriority="high">`:""}</div><div class="body"><div class="logo" aria-hidden="true">${esc(Array.from(c.name)[0]?.toLocaleUpperCase(lang)??"")}${logo?`<img src="${logo}" alt="" width="256" height="256">`:""}</div>${purpose?purposeBody:legacyBody}<footer><a href="${esc(origin+href(lang,"/report"))}?code=${encodeURIComponent(slug)}" rel="nofollow noopener">${esc(t.report)}</a>${branded?`<a href="${esc(origin+href(lang,"/"))}" rel="nofollow noopener">${esc(t.madeWith)}</a>`:""}</footer></div>`}</main>${form&&!success?`<script>${formScript}</script>`:""}</body></html>`;
  return {html,scriptHash:form?formScriptHash:null};
}
