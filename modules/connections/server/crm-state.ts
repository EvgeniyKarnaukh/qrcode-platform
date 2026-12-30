import "server-only";
import {serviceSupabase} from "@/modules/core/server";
import {hasPermission,type AccountContext} from "@/modules/workspaces/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {connectionKey,encryptSecret,decryptSecret} from "../domain/crypto.ts";
import {crmNames,type OAuthService,salesforceId} from "../domain/crm.ts";
import {authorizationUrl,crmEnabled,exchange,hash,randomState,zohoRegion} from "./crm-oauth.ts";
import {randomUUID} from "node:crypto";
import {withCrmLock} from "./crm-lock.ts";
const db=serviceSupabase;
const key=()=>connectionKey(process.env.CONNECTIONS_KEY);
async function allowed(account:AccountContext){return !!key()&&hasPermission(account,"connections.manage")&&can(await getEntitlements(account.accountId),"connections");}
export async function beginOAuth(account:AccountContext,service:OAuthService){
 if(!crmEnabled(service)||!await allowed(account))return null;
 const state=randomState(),cookie=randomState(),verifier=randomState(),stateHash=hash(state);
 await db().from("connection_oauth_states").delete().lt("expires_at",new Date().toISOString());
 const {error}=await db().from("connection_oauth_states").insert({state_hash:stateHash,cookie_hash:hash(cookie),user_id:account.userId,account_id:account.accountId,service,verifier:encryptSecret(key()!,stateHash,verifier)});
 if(error)return null;
 return {url:authorizationUrl(service,state,verifier),cookie};
}
export async function completeOAuth(account:AccountContext,service:OAuthService,params:URLSearchParams,cookie:string|undefined){
 if(!crmEnabled(service)||!await allowed(account))return "denied";
 const state=params.get("state");if(!state||!cookie||state.length!==43||cookie.length!==43)return "expired";
 const h=hash(state);
 // DELETE ... RETURNING consumes the state atomically even if exchange fails.
 const {data,error}=await db().from("connection_oauth_states").delete().eq("state_hash",h).eq("cookie_hash",hash(cookie)).eq("user_id",account.userId).eq("account_id",account.accountId).eq("service",service).gt("expires_at",new Date().toISOString()).select("verifier").maybeSingle<{verifier:string}>();
 if(error||!data)return "expired";
 if(params.has("error"))return "denied";
 const code=params.get("code"),accounts=service==="zoho"?params.get("accounts-server")??undefined:undefined;
 if(!code||service==="zoho"&&(!accounts||!zohoRegion(accounts)))return "denied";
 const {data:existing,error:lookupError}=await db().from("connections").select("id,status").eq("account_id",account.accountId).eq("service",service).maybeSingle<{id:string;status:string}>();
 if(lookupError||existing&&existing.status!=="broken")return "denied";
 const secret=await exchange(service,code,decryptSecret(key()!,h,data.verifier),accounts);
 const id=existing?.id??randomUUID(),encrypted=encryptSecret(key()!,id,JSON.stringify(secret));
 let saved=false;
 if(existing){
  saved=await withCrmLock(id,async lock=>{
   const {data}=await db().from("connections").update({secret:encrypted,status:"on",last_error:null,last_notice_at:null}).eq("id",id).eq("account_id",account.accountId).eq("status","broken").eq("config->>lock",lock).select("id").maybeSingle();
   return !!data;
  })??false;
 }else{
  const {error}=await db().from("connections").insert({id,account_id:account.accountId,service,name:crmNames[service],secret:encrypted,created_by:account.userId});saved=!error;
 }
 // Do not revoke on a failed reconnect: a provider may have issued the same
 // grant to the winner of a concurrent installation.
 if(!saved)return "denied";
 return "connected";
}
export async function connectSalesforce(account:AccountContext,org:string){
 if(!crmEnabled("salesforce")||!await allowed(account)||!salesforceId(org))return null;
 const id=randomUUID();
 const {error}=await db().from("connections").insert({id,account_id:account.accountId,service:"salesforce",name:crmNames.salesforce,secret:encryptSecret(key()!,id,JSON.stringify({org})),created_by:account.userId});
 return error?null:id;
}
