"use client";
import {useState,useTransition} from "react";
import {Sheet} from "@/app/_components/account/sheet";
import {accountDanger,accountPair,accountQuiet,accountSheetHeading} from "@/app/_components/chrome-classes";
import type {RequestsMessages} from "@/messages/requests";
import {updateRequest} from "../actions";
export function DeleteRequest({id,list,t}:{id:string;list:string;t:RequestsMessages["delete"]}){
 const [open,setOpen]=useState(false),[busy,start]=useTransition();
 return <><button type="button" className={accountQuiet+" !text-alert max-sm:px-3"} data-testid="request-delete" onClick={()=>setOpen(true)}>{t.button}</button>{open&&<Sheet open onClose={()=>setOpen(false)} label={t.title} busy={busy} testId="request-delete-confirm"><h2 className={accountSheetHeading}>{t.title}</h2><p className="text-muted">{t.text}</p><div className={accountPair}><button type="button" className={accountDanger} data-testid="request-delete-yes" disabled={busy} onClick={()=>start(()=>updateRequest(id,"delete",list))}>{t.button}</button><button type="button" data-sheet-focus className={accountQuiet} disabled={busy} onClick={()=>setOpen(false)}>{t.keep}</button></div></Sheet>}</>;
}
