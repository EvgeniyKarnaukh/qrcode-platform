"use client";
import {useState,useTransition} from "react";
import {Sheet} from "@/app/_components/account/sheet";
import {accountPrimary,accountQuiet} from "@/app/_components/chrome-classes";
import type {RequestsMessages} from "@/messages/requests";
import {updateRequest} from "../actions";
export function DeleteRequest({id,list,t}:{id:string;list:string;t:RequestsMessages["delete"]}){
 const [open,setOpen]=useState(false),[busy,start]=useTransition();
 return <><button type="button" className={accountQuiet} data-testid="request-delete" onClick={()=>setOpen(true)}>{t.button}</button>{open&&<Sheet open onClose={()=>setOpen(false)} label={t.title} busy={busy} testId="request-delete-confirm"><h2 className="text-xl font-semibold">{t.title}</h2><p>{t.text}</p><button className={accountPrimary} data-testid="request-delete-yes" disabled={busy} onClick={()=>start(()=>updateRequest(id,"delete",list))}>{t.button}</button><button className={accountQuiet} disabled={busy} onClick={()=>setOpen(false)}>{t.keep}</button></Sheet>}</>;
}
