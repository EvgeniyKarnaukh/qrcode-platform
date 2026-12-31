import {createHash,randomBytes} from "node:crypto";
import {isOAuthService,type OAuthService,type CrmService} from "../domain/crm.ts";
import {crmHttp,check,CrmError,object,type CrmHttp} from "./crm-http.ts";
export type OAuthSecret={access:string;refresh:string;expires:number;api:string;accounts?:string};
export type SalesforceSecret={org:string};
const regions:Record<string,string> = {"https://accounts.zoho.com":"https://www.zohoapis.com","https://accounts.zoho.eu":"https://www.zohoapis.eu","https://accounts.zoho.in":"https://www.zohoapis.in","https://accounts.zoho.com.au":"https://www.zohoapis.com.au","https://accounts.zoho.com.cn":"https://www.zohoapis.com.cn","https://accounts.zoho.jp":"https://www.zohoapis.jp","https://accounts.zohocloud.ca":"https://www.zohoapis.ca"};
export const zohoRegion=(accounts:string)=>Object.hasOwn(regions,accounts)?regions[accounts]:null;
export function pipedriveApi(value:unknown):string|null{
 if(typeof value!=="string")return null;
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.pathname==="/"&&!u.search&&!u.hash&&/^[a-z0-9-]+\.pipedrive\.com$/.test(u.hostname)?u.origin:null;}catch{return null;}
}
export const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
export const randomState=()=>randomBytes(32).toString("base64url");
const challenge=(value:string)=>createHash("sha256").update(value).digest("base64url");
const credentials=(service:OAuthService)=>({client_id:process.env[service.toUpperCase()+"_CLIENT_ID"]??"",client_secret:process.env[service.toUpperCase()+"_CLIENT_SECRET"]??""});
export function crmEnabled(service:CrmService){
 if(service==="salesforce")return process.env.SALESFORCE_CONNECTIONS==="on";
 const c=credentials(service);return !!(c.client_id&&c.client_secret);
}
export function siteOrigin(){
 const url=new URL(process.env.SITE_URL??"https://lifetimeqrcode.com");
 if(url.protocol!=="https:"&&!(process.env.VERCEL_ENV!=="production"&&url.origin==="http://localhost:3000"))throw new CrmError("rejected");
 return url.origin;
}
export const callbackUrl=(service:OAuthService)=>siteOrigin()+"/api/connections/"+service+"/callback";
const scopes={hubspot:"crm.objects.contacts.read crm.objects.contacts.write",pipedrive:"",zoho:"ZohoCRM.modules.leads.READ,ZohoCRM.modules.leads.CREATE,ZohoCRM.modules.notes.CREATE,ZohoCRM.coql.READ"};
export function authorizationUrl(service:OAuthService,state:string,verifier:string){
 const url=new URL(service==="hubspot"?"https://app.hubspot.com/oauth/authorize":service==="pipedrive"?"https://oauth.pipedrive.com/oauth/authorize":"https://accounts.zoho.com/oauth/v2/auth");
 const params:Record<string,string>={client_id:credentials(service).client_id,redirect_uri:callbackUrl(service),state,response_type:"code"};
 if(scopes[service])params.scope=scopes[service];
 if(service==="zoho")Object.assign(params,{access_type:"offline",prompt:"consent",code_challenge:challenge(verifier),code_challenge_method:"S256"});
 url.search=new URLSearchParams(params).toString();return url;
}
function tokenUrl(service:OAuthService,accounts?:string){
 if(service==="hubspot")return "https://api.hubapi.com/oauth/2026-03/token";
 if(service==="pipedrive")return "https://oauth.pipedrive.com/oauth/token";
 if(!accounts||!zohoRegion(accounts))throw new CrmError("rejected");
 return accounts+"/oauth/v2/token";
}
function authHeaders(service:OAuthService,form:Record<string,string>){
 const c=credentials(service);
 const headers:Record<string,string>={"Content-Type":"application/x-www-form-urlencoded"};
 if(service==="pipedrive")headers.Authorization="Basic "+Buffer.from(c.client_id+":"+c.client_secret).toString("base64");
 else Object.assign(form,c);
 return headers;
}
async function token(service:OAuthService,form:Record<string,string>,accounts:string|undefined,previous:OAuthSecret|undefined,http:CrmHttp){
 const result=await http(new URL(tokenUrl(service,accounts)),"POST",authHeaders(service,form),new URLSearchParams(form).toString());
 const data=object(result.data);
 if(data.error==="invalid_grant"||data.error==="invalid_code"||data.error==="invalid_token")throw new CrmError("authorization");
 check(result);
 const access=data.access_token,refresh=data.refresh_token??previous?.refresh,expires=Number(data.expires_in);
 const api=service==="hubspot"?"https://api.hubapi.com":service==="pipedrive"?pipedriveApi(data.api_domain??previous?.api):accounts?zohoRegion(accounts):null;
 if(typeof access!=="string"||!access||typeof refresh!=="string"||!refresh||!Number.isFinite(expires)||expires<=0||!api||service==="zoho"&&data.api_domain!==undefined&&data.api_domain!==api)throw new CrmError("rejected");
 return {access,refresh,expires:Date.now()+expires*1000,api,...(accounts?{accounts}:{})};
}
export function exchange(service:OAuthService,code:string,verifier:string,accounts?:string,http:CrmHttp=crmHttp){
 const form:Record<string,string>={grant_type:"authorization_code",code,redirect_uri:callbackUrl(service)};
 if(service==="zoho")form.code_verifier=verifier;
 return token(service,form,accounts,undefined,http);
}
export function refresh(service:OAuthService,secret:OAuthSecret,http:CrmHttp=crmHttp){
 return token(service,{grant_type:"refresh_token",refresh_token:secret.refresh},secret.accounts,secret,http);
}
export async function revoke(service:CrmService,secret:OAuthSecret|SalesforceSecret,http:CrmHttp=crmHttp){
 if(!isOAuthService(service)||!("refresh" in secret))return;
 const c=credentials(service);
 const form:Record<string,string>={token:secret.refresh,token_type_hint:"refresh_token"};
 let url:string;let headers:Record<string,string>={"Content-Type":"application/x-www-form-urlencoded"};
 if(service==="hubspot"){url="https://api.hubapi.com/oauth/2026-03/token/revoke";Object.assign(form,c);}
 else if(service==="pipedrive"){url="https://oauth.pipedrive.com/oauth/revoke";headers=authHeaders(service,form);}
 else {if(!secret.accounts||!zohoRegion(secret.accounts))throw new CrmError("rejected");
  url=secret.accounts+"/oauth/v2/revoke/token";headers.Authorization="Basic "+Buffer.from(c.client_id+":"+c.client_secret).toString("base64");delete form.token_type_hint;form.token_type="refresh_token";}
 const res=await http(new URL(url),"POST",headers,new URLSearchParams(form).toString());
 if(res.status===400&&["invalid_token","invalid_grant"].includes(String(object(res.data).error)))return;
 check(res);
}
