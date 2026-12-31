import {availableSlots} from "@/modules/pages/server";
export async function GET(request:Request,{params}:RouteContext<"/api/pages/[slug]/slots">){
 const slug=(await params).slug.toLowerCase(),u=new URL(request.url),headers={"Cache-Control":"no-store","Access-Control-Allow-Origin":"*","X-Robots-Tag":"noindex"};
 try{const result=await availableSlots(slug,u.searchParams.get("service")??"",u.searchParams.get("from")??"",request.headers.get("x-vercel-forwarded-for")?.split(",")[0]??"unknown");return Response.json(result??{available:false},{status:result?200:503,headers});}catch{return Response.json({available:false},{status:503,headers});}
}
