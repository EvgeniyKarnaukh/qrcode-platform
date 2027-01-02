import { getDestinationIssue } from "@/modules/codes";
import { buildEmailPayload, buildPhonePayload } from "@/modules/qr-render";
import {isPagePurpose,parsePurposes,validPurposes,type PagePurpose,type PurposeSettings} from "./purpose.ts";
import { ART, type ArtId } from "./art.ts";

export const COLORS = {
  terracotta: ["#a8431f", "#fdebe2"], green: ["#24693f", "#e4f2e0"],
  violet: ["#5b3f86", "#f0eaf8"], teal: ["#0b6b66", "#ddf3ef"],
  blue: ["#1b5fa8", "#e4eefb"], rose: ["#a52a55", "#fbe6ee"],
  ochre: ["#7a5200", "#fbf0d6"], slate: ["#33475b", "#e8edf2"],
} as const;
export type PageColor = keyof typeof COLORS;
export const DAYS = ["mon","tue","wed","thu","fri","sat","sun"] as const;
export type Day = typeof DAYS[number];
export type Span = { from: string; to: string };
export type Hours = { timeZone: string; days: Record<Day, Span[]> };
export interface PageContent {
  v: 1;
  purpose?: PagePurpose;
  purposes?: PurposeSettings;
  cover: { kind: "art"; id: ArtId } | { kind: "photo"; file: string };
  color: PageColor;
  logo: { kind: "letter" } | { kind: "file"; file: string };
  name: string;
  text: string;
  button: { label: string; url: string } | null;
  note: string;
  phone: string;
  email: string;
  address: string;
  hours: Hours | null;
  show: { button?: boolean; contact: boolean; hours: boolean; form: boolean; booking: boolean };
}
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => v !== null && typeof v === "object" && !Array.isArray(v) ? v as Obj : {};
const str = (v: unknown, max: number) => typeof v === "string" ? Array.from(v).slice(0,max).join("") : "";
const size = (v: string) => Array.from(v).length;
const file = (v: unknown): v is string => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
const time = (v: unknown): v is string => typeof v === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
const zone = (v: unknown): v is string => {
  if (typeof v !== "string" || v.length > 100) return false;
  try { new Intl.DateTimeFormat("en", {timeZone:v}); return true; } catch { return false; }
};
export const validLink = (v: unknown): v is string => typeof v === "string" && /^https:\/\//i.test(v) && !getDestinationIssue(v);
export const validPhone = (v: string) => /^[+()\d .-]+$/.test(v) && buildPhonePayload({phone:v}).ok;
export const validEmail = (v: string) => !/[?&#%,;\r\n]/.test(v) && buildEmailPayload({to:v,subject:"",body:""}).ok;
const validSpan = (v: unknown): v is Span => {
  const s = obj(v); return time(s.from) && time(s.to) && s.from !== s.to;
};
function hoursFrom(v: unknown): Hours | null {
  const h = obj(v);
  if (!zone(h.timeZone)) return null;
  const days = obj(h.days);
  return {timeZone:h.timeZone, days:Object.fromEntries(DAYS.map(d => {
    const spans = days[d];
    return [d, Array.isArray(spans) ? spans.filter(validSpan).slice(0,2).map(s => ({from:s.from,to:s.to})) : []];
  })) as Hours["days"]};
}
export function parsePage(raw: unknown, fallbackName = ""): PageContent {
  try {
    const r = obj(raw), c = obj(r.cover), l = obj(r.logo), b = obj(r.button), s = obj(r.show);
    const phone = str(r.phone, 60), email = str(r.email, 254);
    return {
      v:1, ...(isPagePurpose(r.purpose)?{purpose:r.purpose}:{}), ...(r.purposes&&typeof r.purposes==="object"&&!Array.isArray(r.purposes)?{purposes:parsePurposes(r.purposes)}:{}), cover:c.kind === "photo" && file(c.file) ? {kind:"photo",file:c.file} :
        {kind:"art",id:c.kind === "art" && typeof c.id === "string" && Object.hasOwn(ART,c.id) ? c.id as ArtId : "plain"},
      color:typeof r.color === "string" && Object.hasOwn(COLORS,r.color) ? r.color as PageColor : "teal",
      logo:l.kind === "file" && file(l.file) ? {kind:"file",file:l.file} : {kind:"letter"},
      name:str(r.name,60).trim() || str(fallbackName,60).trim(),
      text:str(r.text,200), note:str(r.note,600),
      button:validLink(b.url) && str(b.label,30).trim() ? {label:str(b.label,30),url:b.url} : null,
      phone:validPhone(phone) ? phone : "", email:validEmail(email) ? email : "", address:str(r.address,200),
      hours:hoursFrom(r.hours), show:{button:s.button !== false,contact:s.contact !== false,hours:s.hours !== false,form:s.form === true,booking:s.booking === true},
    };
  } catch { return parsePage(null, typeof fallbackName === "string" ? fallbackName : ""); }
}
export type PageIssues = Partial<Record<keyof PageContent, "required"|"too-long"|"invalid">>;
export function validatePage(input: unknown): PageIssues {
  const r = obj(input), issues: PageIssues = {};
  if (r.v !== 1) issues.v = "invalid";
  if (r.purpose!==undefined&&!isPagePurpose(r.purpose)) issues.purpose="invalid";
  if (r.purposes!==undefined&&!validPurposes(r.purposes)) issues.purposes="invalid";
  if (isPagePurpose(r.purpose)&&!obj(r.purposes)[r.purpose]) issues.purposes="required";
  for (const [k,max] of Object.entries({name:60,text:200,note:600,address:200,phone:60,email:254}) as [keyof PageIssues,number][]) {
    const v = r[k];
    if (k === "name" && (typeof v !== "string" || !v.trim())) issues[k] = "required";
    else if (v !== undefined && typeof v !== "string") issues[k] = "invalid";
    else if (typeof v === "string" && size(v) > max) issues[k] = "too-long";
  }
  if (typeof r.phone === "string" && r.phone && !validPhone(r.phone)) issues.phone ??= "invalid";
  if (typeof r.email === "string" && r.email && !validEmail(r.email)) issues.email ??= "invalid";
  const c = obj(r.cover), l = obj(r.logo), b = obj(r.button), s = obj(r.show);
  if (!(c.kind === "art" && typeof c.id === "string" && Object.hasOwn(ART,c.id)) && !(c.kind === "photo" && file(c.file))) issues.cover = "invalid";
  if (typeof r.color !== "string" || !Object.hasOwn(COLORS,r.color)) issues.color = "invalid";
  if (l.kind !== "letter" && !(l.kind === "file" && file(l.file))) issues.logo = "invalid";
  if (r.button !== null && r.button !== undefined) {
    if (typeof b.label !== "string" || !b.label.trim() || !validLink(b.url)) issues.button = "invalid";
    else if (size(b.label)>30) issues.button = "too-long";
  }
  if (r.hours !== null && r.hours !== undefined) {
    const h = obj(r.hours), days = obj(h.days);
    if (!zone(h.timeZone) || DAYS.some(d => !Array.isArray(days[d]) || (days[d] as unknown[]).length > 2 || !(days[d] as unknown[]).every(validSpan))) issues.hours = "invalid";
    else if (overlappingHours(days as Hours["days"])) issues.hours = "invalid";
  }
  if ((s.button !== undefined && typeof s.button !== "boolean") || ["contact","hours","form","booking"].some(k => typeof s[k] !== "boolean")) issues.show = "invalid";
  return issues;
}

/** Treat overnight spans as extending into the following weekday, including Sunday. */
export function overlappingHours(days: Hours["days"]): boolean {
  const minute = (v: string) => Number(v.slice(0,2))*60+Number(v.slice(3));
  const intervals = DAYS.flatMap((day,i) => days[day].map(span => {
    const start=minute(span.from), end=minute(span.to);
    return [i*1440+start,i*1440+end+(end<start?1440:0)];
  }));
  const week=7*1440;
  return intervals.some(([a,b],i) => intervals.some(([c,d],j) => i!==j &&
    [-week,0,week].some(offset => a<d+offset && c+offset<b)));
}
