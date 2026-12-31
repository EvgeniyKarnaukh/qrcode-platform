// Local-only CRM endpoints; no real service or live credentials.
import http from "node:http";
const records=new Map(),notes=[],forms=[],refreshes=[],revocations=[];
let invalid=false,searchFailure=false;
const json=(res,value,status=200)=>{res.statusCode=status;res.setHeader("content-type","application/json");res.end(JSON.stringify(value));};
const ownerKey=(host,email)=>host+":"+email?.toLowerCase();
http.createServer(async(req,res)=>{
 const url=new URL(req.url,"http://localhost");
 const [,host,...pieces]=url.pathname.split("/"),path="/"+pieces.join("/");
 const chunks=[];for await(const chunk of req)chunks.push(chunk);const raw=Buffer.concat(chunks).toString();
 let data={};try{data=JSON.parse(raw);}catch{/* form */}
 const form=new URLSearchParams(raw);
 if(url.pathname==="/health"){res.end("ok");return;}
 if(url.pathname==="/control"){invalid=!!data.invalid;searchFailure=!!data.searchFailure;records.clear();notes.length=forms.length=refreshes.length=revocations.length=0;res.end("ok");return;}
 if(url.pathname==="/state"){json(res,{records:[...records.values()],notes,forms,refreshes,revocations});return;}
 // No token in any URL.
 if(/access-token|refresh-token|client-secret/.test(url.href)){json(res,{error:"secret in URL"},400);return;}
 if(path.endsWith("/token")&&!path.includes("revoke")){
  const refreshing=form.get("grant_type")==="refresh_token";
  if(refreshing){refreshes.push(host);if(invalid){json(res,{error:"invalid_grant"},400);return;}}
  const api=host.includes("pipedrive")?"https://fixture.pipedrive.com":host.includes("zoho")?"https://www.zohoapis.eu":undefined;
  json(res,{access_token:"access-token",refresh_token:"refresh-token",expires_in:refreshing?3600:5,...(api?{api_domain:api}:{})});return;
 }
 if(path.includes("revoke")){revocations.push(host);json(res,{});return;}
 if(host==="webto.salesforce.com"){forms.push(Object.fromEntries(form));res.statusCode=302;res.setHeader("location","https://lifetimeqrcode.com");res.end();return;}
 if(!req.headers.authorization){json(res,{},401);return;}
 if(path.endsWith("/search")||path.endsWith("/coql")){
  if(searchFailure&&host.includes("pipedrive")){json(res,{error:url.href},500);return;}
  const email=path.endsWith("/coql")?data.select_query?.match(/Email = '([^']+)'/)?.[1]:url.searchParams.get("term")??data.filterGroups?.[0]?.filters?.[0]?.value;
  const record=records.get(ownerKey(host,email));
  json(res,host.includes("hubapi")?{results:record?[{id:record.id}]:[]}:host.includes("pipedrive")?{success:true,data:{items:record?[{item:{id:Number(record.id)}}]:[]}}:{data:record?[{id:record.id}]:[]});return;
 }
 if(path.toLowerCase().endsWith("/notes")){
  notes.push({host,data});
  json(res,host.includes("pipedrive")?{success:true}:host.includes("zoho")?{data:[{status:"success"}]}:{id:"55"},201);return;
 }
 if(path.endsWith("/contacts")||path.endsWith("/persons")||path.endsWith("/Leads")){
  const email=data.properties?.email??data.emails?.[0]?.value??data.data?.[0]?.Email;
  const id=String(records.size+1);
  records.set(ownerKey(host,email??id),{host,id,email,data});
  json(res,host.includes("hubapi")?{id}:host.includes("pipedrive")?{success:true,data:{id:Number(id)}}:{data:[{status:"success",details:{id}}]},201);return;
 }
 json(res,{},404);
}).listen(12115,"localhost");
