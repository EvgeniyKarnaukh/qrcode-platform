"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {changeRequest,readRequest} from "@/modules/pages/server";
import {isLabelId} from "@/modules/codes";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
// Server Actions cannot read the [lang] root param, so the page passes its own list address.
const LIST=/^\/(?:[a-z]{2}\/)?dashboard\/requests$/;
export async function updateRequest(id:string,status:"open"|"done"|"delete",list:string){
 const user=await getCurrentUser();
 if(!user||!LIST.test(list))return;
 const account=await getAccountContext(user.id,user.email);
 if(!hasPermission(account,"requests.manage")||!isLabelId(id)||!["open","done","delete"].includes(status)||!await readRequest(account,id))return;
 await changeRequest(account,id,status);
 revalidatePath("/[lang]/dashboard/requests","page");
 revalidatePath("/[lang]/dashboard/requests/[id]","page");
 // The list stays behind a deleted request; otherwise the page shows its new state.
 if(status==="delete")redirect(list);
}

export async function resendRequest(id:string){
 const user=await getCurrentUser();if(!user)return;
 const account=await getAccountContext(user.id,user.email);
 if(!hasPermission(account,"requests.manage")||!isLabelId(id))return;
 await (await import("@/modules/connections/server")).resendConnections(account,id);
 revalidatePath("/[lang]/dashboard/requests/[id]","page");
}
