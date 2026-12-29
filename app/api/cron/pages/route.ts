import {connection} from "next/server";
import {optionalEnv} from "@/modules/core/server";
import {cleanPageRequests} from "@/modules/pages/server";
export async function GET(request:Request){
 await connection();
 const secret=optionalEnv("CRON_SECRET");
 if(!secret||request.headers.get("authorization")!==`Bearer ${secret}`)return new Response(null,{status:404});
 const ok=await cleanPageRequests();
 return Response.json({ok},{status:ok?200:500});
}
