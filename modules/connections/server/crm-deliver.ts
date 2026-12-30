import type {RequestEventData} from "../domain/delivery.ts";
import {type CrmService,type CrmResult} from "../domain/crm.ts";
import {array,check,crmHttp,CrmError,id,object,type CrmHttp} from "./crm-http.ts";
import {pipedriveApi,zohoRegion,type OAuthSecret,type SalesforceSecret} from "./crm-oauth.ts";

const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const note=(r:RequestEventData)=>"Source: "+r.page_name+"\n"+r.message+(r.preferred_date?"\n"+r.preferred_date:"");
const contact=(r:RequestEventData):Record<string,string>=>r.contact_kind==="email"?{email:r.contact}:{phone:r.contact};
function checkedId(value:unknown){const result=id(value);if(!result)throw new CrmError("rejected");return result;}
async function hubspot(r:RequestEventData,s:OAuthSecret,http:CrmHttp){
 const call=async(path:string,body:unknown)=>check(await http(new URL(path,"https://api.hubapi.com"),"POST",{Authorization:"Bearer "+s.access,"Content-Type":"application/json"},JSON.stringify(body)));
 let person:string|null=null;
 if(r.contact_kind==="email"){
  const data=await call("/crm/v3/objects/contacts/search",{filterGroups:[{filters:[{propertyName:"email",operator:"EQ",value:r.contact}]}],limit:1});
  if(!Array.isArray(data.results))throw new CrmError("rejected");
  const first=data.results[0];if(first)person=checkedId(object(first).id);
 }
 if(!person)person=checkedId((await call("/crm/v3/objects/contacts",{properties:{firstname:r.name,...contact(r)}})).id);
 await call("/crm/v3/objects/notes",{properties:{hs_timestamp:r.created_at,hs_note_body:escapeHtml(note(r)).replaceAll("\n","<br>")},associations:[{to:{id:person},types:[{associationCategory:"HUBSPOT_DEFINED",associationTypeId:202}]}]});
}
async function pipedrive(r:RequestEventData,s:OAuthSecret,http:CrmHttp){
 const api=pipedriveApi(s.api);if(!api)throw new CrmError("rejected");
 const headers={Authorization:"Bearer "+s.access,"Content-Type":"application/json"};
 const call=async(path:string,body:unknown)=>{const data=check(await http(new URL(path,api),"POST",headers,JSON.stringify(body)));if(data.success!==true)throw new CrmError("rejected");return data;};
 let person:string|null=null;
 if(r.contact_kind==="email"){
  const url=new URL("/api/v2/persons/search",api);url.search=new URLSearchParams({term:r.contact,fields:"email",exact_match:"true",limit:"1"}).toString();
  const data=check(await http(url,"GET",headers));
  if(data.success!==true||!Array.isArray(object(data.data).items))throw new CrmError("rejected");
  const first=array(object(data.data).items)[0];if(first)person=checkedId(object(object(first).item).id);
 }
 if(!person)person=checkedId(object((await call("/api/v2/persons",{name:r.name,...(r.contact_kind==="email"?{emails:[{value:r.contact,primary:true}]}:{phones:[{value:r.contact,primary:true}]})})).data).id);
 await call("/api/v1/notes",{person_id:Number(person),content:escapeHtml(note(r)).replaceAll("\n","<br>")});
}
async function zoho(r:RequestEventData,s:OAuthSecret,http:CrmHttp){
 const api=s.accounts&&zohoRegion(s.accounts);if(!api||s.api!==api)throw new CrmError("rejected");
 const call=async(path:string,body:unknown)=>{const response=await http(new URL("/crm/v8/"+path,api),"POST",{Authorization:"Zoho-oauthtoken "+s.access,"Content-Type":"application/json"},JSON.stringify(body));return {status:response.status,data:check(response)};};
 let person:string|null=null;
 if(r.contact_kind==="email"){
  // COQL documents doubled single quotes. Reject backslash/control characters
  // rather than allowing a second escape interpretation in the query.
  if(/[\\\x00-\x1f]/.test(r.contact))throw new CrmError("rejected");
  const result=await call("coql",{select_query:"select id from Leads where Email = '"+r.contact.replaceAll("'","''")+"' limit 1"});
  if(result.status!==204&&!Array.isArray(result.data.data))throw new CrmError("rejected");
  const first=array(result.data.data)[0];if(first)person=checkedId(object(first).id);
 }
 if(!person){
  const created=object(array((await call("Leads",{data:[{Last_Name:r.name,...(r.contact_kind==="email"?{Email:r.contact}:{Phone:r.contact})}]})).data.data)[0]);
  if(created.status!=="success")throw new CrmError("rejected");person=checkedId(object(created.details).id);
 }
 const created=object(array((await call("Notes",{data:[{Parent_Id:{id:person,module:{api_name:"Leads"}},Note_Title:r.page_name,Note_Content:note(r),$is_shared_to_client:false}]})).data.data)[0]);
 if(created.status!=="success")throw new CrmError("rejected");
}
async function salesforce(r:RequestEventData,s:SalesforceSecret,http:CrmHttp){
 const body=new URLSearchParams({oid:s.org,retURL:"https://lifetimeqrcode.com",last_name:r.name.slice(0,80),...contact(r),description:note(r),lead_source:r.page_name});
 const result=await http(new URL("https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8"),"POST",{"Content-Type":"application/x-www-form-urlencoded"},body.toString());
 // A normal form submission may redirect to retURL. Do not follow it or
 // infer record creation; only a handover to the service was observed.
 if(result.status===302||result.status===303)return;
 check(result);
}
export async function sendCrm(service:CrmService,r:RequestEventData,secret:OAuthSecret|SalesforceSecret,http:CrmHttp=crmHttp):Promise<CrmResult>{
 try{
  if(service==="salesforce"&&"org" in secret)await salesforce(r,secret,http);
  else if("access" in secret){
   if(service==="hubspot")await hubspot(r,secret,http);
   else if(service==="pipedrive")await pipedrive(r,secret,http);
   else if(service==="zoho")await zoho(r,secret,http);
   else return "rejected";
  }else return "rejected";
  return "sent";
 }catch(error){return error instanceof CrmError?error.reason==="authorization"?"broken":error.reason==="rejected"?"rejected":"retry":"retry";}
}
