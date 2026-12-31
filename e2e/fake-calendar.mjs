import http from "node:http";
const events=new Map();let flags={},calls=[];
const json=(res,status,data)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(data));};
const raw=async req=>{const chunks=[];for await(const chunk of req)chunks.push(chunk);return Buffer.concat(chunks).toString();};
const body=async req=>{try{return JSON.parse(await raw(req));}catch{return {};}};
http.createServer(async(req,res)=>{
 const u=new URL(req.url,"http://localhost"),p=u.pathname,m=req.method;
 if(p==="/health")return json(res,200,{ok:true});
 if(p==="/control"&&m==="POST"){flags=await body(req);if(flags.reset){events.clear();calls=[];}return json(res,200,{ok:true});}
 if(p==="/state")return json(res,200,{events:[...events.values()].map(({id,start,end})=>({id,start,end})),calls});
 calls.push({path:p,method:m,select:u.searchParams.get("$select")??u.searchParams.get("fields")??""});
 if(p.endsWith("/token")){const form=new URLSearchParams(await raw(req)),a=form.get("code")??form.get("refresh_token")?.replace("fixture-refresh-","")??"fixture";return json(res,200,{access_token:"fixture-access-"+a,refresh_token:"fixture-refresh-"+a,expires_in:3600});}
 if(p.endsWith("/revoke"))return json(res,200,{});
 if(!req.headers.authorization?.startsWith("Bearer fixture-access-"))return json(res,401,{error:"not authorized"});
 const account=req.headers.authorization.slice("Bearer fixture-access-".length);
 if(p.endsWith("/calendarList"))return json(res,200,{items:[{id:"fixture-google-"+account,summary:"Fixture calendar",accessRole:"owner",timeZone:"Europe/Dublin"}]});
 if(p.endsWith("/me/calendars"))return json(res,200,{value:[{id:"fixture-outlook-"+account,name:"Fixture calendar",canEdit:true}]});
 if(p.endsWith("/freeBusy")||p.endsWith("/calendarView")){const b=p.endsWith("/freeBusy")?await body(req):{};if(flags.slow)await new Promise(r=>setTimeout(r,5000));if(res.destroyed)return;const rows=[...events.values()].map(e=>({start:e.start,end:e.end}));
 if(p.endsWith("/freeBusy")){const id=b.items?.[0]?.id;if(!id)return json(res,400,{error:"no calendar"});return json(res,200,{calendars:{[id]:{busy:rows}}});}return json(res,200,{value:rows.map(e=>({start:{dateTime:e.start,timeZone:"UTC"},end:{dateTime:e.end,timeZone:"UTC"},showAs:"busy",subject:"NEVER_RETURN"}))});}
 if(p.includes("/events")){const eventId=p.split("/events/")[1];if(m==="POST"){const b=await body(req);if(flags.fail)return json(res,400,{error:"fixture failure"});const id=b.id??b.transactionId;if(!id||b.attendees)return json(res,400,{});const date=v=>v.dateTime.endsWith("Z")?v.dateTime:v.dateTime+"Z";events.set(id,{id,start:date(b.start),end:date(b.end)});return json(res,200,{id});}if(m==="DELETE"){events.delete(eventId);return json(res,204,null);}const row=events.get(eventId),event=e=>({id:e.id,start:{dateTime:e.start,timeZone:"UTC"},end:{dateTime:e.end,timeZone:"UTC"}});if(eventId)return row?json(res,200,event(row)):json(res,404,{});const filter=u.searchParams.get("$filter")??"";return json(res,200,{value:[...events.values()].filter(e=>filter.includes(e.id)).map(event)});}
 return json(res,404,{});
}).listen(12116,"127.0.0.1");
