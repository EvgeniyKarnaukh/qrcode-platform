"use client";
import {useEffect,useRef,useState} from "react";
import {ART,renderPage,type PageContent,type ArtId,type BookingSettings,type PaymentSettings,type RenderForm} from "@/modules/pages";
import type {PageEditorMessages} from "@/messages/page-editor";
import type {PageMessages} from "@/messages/page";
import {format,type Locale} from "@/modules/i18n";
export function PagePreview({content,t,m,locale,origin,slug="",branded=true,form,booking,payment}:{content:PageContent;t:PageEditorMessages;m:PageMessages;locale:Locale;origin:string;slug?:string;branded?:boolean;form?:RenderForm|null;booking?:BookingSettings|null;payment?:PaymentSettings|null}){
  const box=useRef<HTMLDivElement>(null);
  const [width,setWidth]=useState(300);
  const [now,setNow]=useState(()=>new Date(0));
  useEffect(()=>{
    const node=box.current;if(!node)return;
    const observer=new ResizeObserver(([entry])=>setWidth(Math.min(390,entry.contentRect.width)));
    observer.observe(node);
    const initial=setTimeout(()=>setNow(new Date()),0);
    const timer=setInterval(()=>setNow(new Date()),30_000);
    return ()=>{observer.disconnect();clearTimeout(initial);clearInterval(timer);};
  },[]);
  const html=renderPage({content,messages:m,lang:locale,slug,now,origin,branded,form,booking,payment}).html;
  const height=Math.max(680,330+(form?420:0)+Math.ceil((content.text.length+(content.purposes?.news?.text.length??0))/35)*24+Math.ceil(content.note.length/35)*24+(content.button?68:0)+(booking?.enabled?68:0)+(content.show.contact?120:0)+(content.hours&&content.show.hours?240:0));
  return <div ref={box} className="mx-auto w-full max-w-[390px] overflow-x-hidden overflow-y-auto rounded-[24px] border-[6px] border-ink bg-white" style={{height:Math.ceil(width/390*680)+12}}>
    <div style={{height:Math.ceil(height*width/390)}}><iframe data-testid="page-preview" title={format(t.preview,{name:content.name})} sandbox="" srcDoc={html} tabIndex={-1} className="origin-top-left border-0 pointer-events-none" style={{width:390,height,transform:`scale(${width/390})`}} /></div>
  </div>;
}
export function ArtPicker({value,onChange,t,scroll=false}:{value:PageContent["cover"];onChange:(id:ArtId)=>void;t:PageEditorMessages;scroll?:boolean}){
  return <fieldset className="min-w-0"><legend className="mb-2 font-medium">{t.look.pick}</legend>
    <div className={scroll?"flex gap-2 overflow-x-auto pb-2":"grid grid-cols-3 gap-2"}>
      {Object.values(ART).filter(a=>a.offered||value.kind==="art"&&value.id===a.id).map(a=><label key={a.id} className={`cursor-pointer rounded-lg border p-1 text-center text-xs has-[:checked]:border-evergreen has-[:checked]:ring-2 has-[:checked]:ring-evergreen ${scroll?"w-24 shrink-0":""}`}>
        <input type="radio" name="page-drawing" data-testid={`page-art-${a.id}`} checked={value.kind==="art"&&value.id===a.id} onChange={()=>onChange(a.id)} className="size-4 accent-evergreen"/>
        <span aria-hidden="true" className="block overflow-hidden rounded [&>svg]:w-full [&>svg]:h-auto" dangerouslySetInnerHTML={{__html:a.svg}}/>
        {t.drawing[a.id]}
      </label>)}
    </div>
  </fieldset>;
}

export function PageIcon({name}:{name:"look"|"text"|"button"|"contact"|"hours"|"note"|"view"|"website"|"page"|"other"}){
  const paths={look:"M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M15 8h.01",text:"M4 5h16M12 5v15",button:"M4 7h16v10H4zM9 12h6",contact:"M21 16v4c-9 1-17-7-17-16h4l2 5-2 2c1 3 3 5 6 6l2-3z",hours:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",note:"M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",view:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",website:"M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",page:"M6 3h12v18H6zM9 8h6M9 12h6M9 16h4",other:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"};
  return <svg aria-hidden="true" className="size-5 shrink-0 text-evergreen-deep" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
