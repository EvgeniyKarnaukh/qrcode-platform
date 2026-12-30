import http from "node:http";
const events=[];
let statuses=[200],delay=0;
http.createServer(async(req,res)=>{
 if(req.url==="/health"){res.end("ok");return;}
 if(req.method==="GET"&&req.url==="/events"){res.setHeader("content-type","application/json");res.end(JSON.stringify(events));return;}
 const chunks=[];for await(const chunk of req)chunks.push(chunk);
 const body=Buffer.concat(chunks).toString();
 if(req.url==="/control"){const c=JSON.parse(body);statuses=c.statuses;delay=c.delay??0;events.length=0;res.end("ok");return;}
 events.push({body,headers:req.headers});
 // Capture this request's status before sleeping, so later controls do not
 // alter an already accepted request or consume the next scenario's status.
 const status=statuses.length>1?statuses.shift():statuses[0];
 if(delay)await new Promise(r=>setTimeout(r,delay));
 res.statusCode=status;res.end("");
}).listen(12114,"localhost");
