import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {exportRequests,exportPageBookings} from "@/modules/pages/server";
import {requestFilter} from "@/modules/pages";
import {csvCell} from "@/modules/portability";
import {DEFAULT_LOCALE,isLocale} from "@/modules/i18n";
import bookingCopy from "@/messages/booking";
import copy from "@/messages/requests";
// Route Handlers cannot read the [lang] root param (getMessages): take it from the route.
export async function GET(request:Request,ctx:RouteContext<"/[lang]/dashboard/requests/export">){
 const {lang}=await ctx.params;
 const user=await getCurrentUser();if(!user)return new Response(null,{status:404});
 const account=await getAccountContext(user.id,user.email);if(!hasPermission(account,"requests.manage"))return new Response(null,{status:404});
 if(new URL(request.url).searchParams.get("kind")==="bookings"){
 const locale=isLocale(lang)?lang:DEFAULT_LOCALE;const [rows,t,r]=await Promise.all([exportPageBookings(account),bookingCopy.load(locale),copy.load(locale)]);
 const lines=[[r.column.page,t.owner.serviceName,r.column.name,t.visitor.email,r.column.date,r.column.status].map(csvCell).join(","),...rows.map(row=>[row.page_name,row.service.name,row.name,row.email,row.starts_at,row.status].map(csvCell).join(","))];
 return new Response("\uFEFF"+lines.join("\r\n")+"\r\n",{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="bookings.csv"',"Cache-Control":"private, no-store"}});
 }
 const [rows,t]=await Promise.all([exportRequests(account,requestFilter(new URL(request.url).searchParams.get("filter"))),copy.load(isLocale(lang)?lang:DEFAULT_LOCALE)]);
 const lines=[Object.values(t.column).map(csvCell).join(","),...rows.map(r=>[r.created_at,r.page_name,r.code_name,r.name,r.contact,r.message,r.preferred_date??"",r.status].map(csvCell).join(","))];
 return new Response("\uFEFF"+lines.join("\r\n")+"\r\n",{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="requests.csv"',"Cache-Control":"private, no-store"}});
}
