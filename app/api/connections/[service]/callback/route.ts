import {NextResponse,type NextRequest} from "next/server";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext} from "@/modules/workspaces/server";
import {completeOAuth,completeCalendar,siteOrigin} from "@/modules/connections/server";
import {isOAuthService,isCalendarProvider} from "@/modules/connections";
export async function GET(request:NextRequest,{params}:RouteContext<"/api/connections/[service]/callback">){
 const {service}=await params;if(!isOAuthService(service)&&!isCalendarProvider(service))return new Response(null,{status:404});
 const origin=siteOrigin();let result="denied";
 try{const user=await getCurrentUser();if(user){const account=await getAccountContext(user.id,user.email);result=await (isCalendarProvider(service)?completeCalendar(account,service,request.nextUrl.searchParams,request.cookies.get("crm_state_"+service)?.value):completeOAuth(account,service,request.nextUrl.searchParams,request.cookies.get("crm_state_"+service)?.value));}}catch{/* only our safe reason */}
 const response=NextResponse.redirect(origin+"/dashboard/connections?"+(isCalendarProvider(service)?"calendar":"crm")+"="+service+"&result="+result);
 response.cookies.set("crm_state_"+service,"",{httpOnly:true,secure:origin.startsWith("https:"),sameSite:"lax",path:"/api/connections/"+service,maxAge:0});
 response.headers.set("Cache-Control","no-store");response.headers.set("Referrer-Policy","no-referrer");return response;
}
