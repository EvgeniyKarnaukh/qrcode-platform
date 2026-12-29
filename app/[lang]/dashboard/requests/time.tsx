"use client";
import {useEffect,useState} from "react";
import {intlLocale,type Locale} from "@/modules/i18n";
export function RequestTime({value,locale,yesterday}:{value:string;locale:Locale;yesterday:string}){
 const [zone,setZone]=useState("UTC");
 useEffect(()=>{const timer=setTimeout(()=>setZone(Intl.DateTimeFormat().resolvedOptions().timeZone),0);return()=>clearTimeout(timer);},[]);
 const d=new Date(value),now=new Date(),date=(v:Date)=>new Intl.DateTimeFormat("en-CA",{dateStyle:"short",timeZone:zone}).format(v);
 const text=date(d)===date(now)?new Intl.DateTimeFormat(intlLocale(locale),{hour:"2-digit",minute:"2-digit",timeZone:zone}).format(d):date(d)===date(new Date(now.getTime()-86400000))?yesterday:new Intl.DateTimeFormat(intlLocale(locale),{day:"numeric",month:"short",timeZone:zone}).format(d);
 return <time dateTime={value} suppressHydrationWarning>{text}</time>;
}
