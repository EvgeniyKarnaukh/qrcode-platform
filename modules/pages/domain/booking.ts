import {validLink} from "./content.ts";
export type BookingSettings={enabled:boolean;label:string;url:string};
export function parseBooking(value:unknown):BookingSettings|null{
 if(!value||typeof value!=="object")return null;
 const v=value as Record<string,unknown>;
 if(typeof v.enabled!=="boolean"||typeof v.label!=="string"||Array.from(v.label).length>30||typeof v.url!=="string"||v.url.length>2048)return null;
 if(v.enabled&&(!v.label.trim()||!validLink(v.url)))return null;
 if(v.url&&!validLink(v.url))return null;
 return {enabled:v.enabled,label:v.label.trim(),url:v.url.trim()};
}
