import {createHmac,randomBytes,timingSafeEqual} from "node:crypto";
const mac=(key:string,value:string)=>createHmac("sha256",key).update(value).digest("base64url");
export function makeStamp(key:string,slug:string,now=Date.now()){
 const body=now+"."+randomBytes(18).toString("base64url");
 return body+"."+mac(key,slug+"."+body);
}
export function verifyStamp(key:string,slug:string,stamp:string,now=Date.now()){
 const [time,nonce,signature,...extra]=stamp.split(".");
 if(extra.length||!/^\d{13}$/.test(time??"")||! /^[\w-]{24}$/.test(nonce??"")||! /^[\w-]{43}$/.test(signature??""))return false;
 const age=now-Number(time);
 if(age<2000||age>86400000)return false;
 return timingSafeEqual(Buffer.from(signature),Buffer.from(mac(key,slug+"."+time+"."+nonce)));
}
export const senderHash=(key:string,ip:string,now=new Date())=>mac(key,"sender:"+now.toISOString().slice(0,10)+":"+ip);
export const confirmationToken=(key:string,id:string)=>id+"."+mac(key,"confirm:"+id);
export function verifyConfirmation(key:string,token:string){
 const [id,sig,...extra]=token.split(".");
 if(extra.length||! /^[a-f0-9-]{36}$/.test(id??"")||! /^[\w-]{43}$/.test(sig??""))return null;
 return timingSafeEqual(Buffer.from(sig),Buffer.from(mac(key,"confirm:"+id)))?id:null;
}
