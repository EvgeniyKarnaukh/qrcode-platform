import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {exportRequests} from "@/modules/pages/server";
import {requestFilter} from "@/modules/pages";
import {csvCell} from "@/modules/portability";
import {getMessages} from "@/modules/i18n/server";
import copy from "@/messages/requests";
export async function GET(request:Request){
 const user=await getCurrentUser();if(!user)return new Response(null,{status:404});
 const account=await getAccountContext(user.id,user.email);if(!hasPermission(account,"requests.manage"))return new Response(null,{status:404});
 const [rows,t]=await Promise.all([exportRequests(account,requestFilter(new URL(request.url).searchParams.get("filter"))),getMessages(copy)]);
 const lines=[Object.values(t.column).map(csvCell).join(","),...rows.map(r=>[r.created_at,r.page_name,r.code_name,r.name,r.contact,r.message,r.preferred_date??"",r.status].map(csvCell).join(","))];
 return new Response("\uFEFF"+lines.join("\r\n")+"\r\n",{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="requests.csv"',"Cache-Control":"private, no-store"}});
}
