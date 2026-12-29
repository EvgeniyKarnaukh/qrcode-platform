import {notFound,redirect} from "next/navigation";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {getHref} from "@/modules/i18n/server";
export async function requestsAccount(){
 const [user,to]=await Promise.all([getCurrentUser(),getHref()]);
 if(!user)redirect(to("/login"));
 const account=await getAccountContext(user.id,user.email);
 if(!hasPermission(account,"requests.manage"))notFound();
 return account;
}
