import {NextResponse} from "next/server";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext} from "@/modules/workspaces/server";
import {beginOAuth,beginCalendar,siteOrigin} from "@/modules/connections/server";
import {isOAuthService,isCalendarProvider} from "@/modules/connections";
export async function GET(_request:Request,{params}:RouteContext<"/api/connections/[service]/start">){
 const {service}=await params;
 if(!isOAuthService(service)&&!isCalendarProvider(service))return new Response(null,{status:404});
 const origin=siteOrigin();
 const failed=()=>NextResponse.redirect(origin+"/dashboard/connections?"+(isCalendarProvider(service)?"calendar":"crm")+"="+service+"&result=denied");
 try{
  const user=await getCurrentUser();if(!user)return failed();
  const account=await getAccountContext(user.id,user.email);
  const started=await (isCalendarProvider(service)?beginCalendar(account,service):beginOAuth(account,service));if(!started)return failed();
  const response=NextResponse.redirect(started.url);
  response.cookies.set("crm_state_"+service,started.cookie,{httpOnly:true,secure:origin.startsWith("https:"),sameSite:"lax",path:"/api/connections/"+service,maxAge:600});
  response.headers.set("Cache-Control","no-store");response.headers.set("Referrer-Policy","no-referrer");return response;
 }catch{return failed();}
}
