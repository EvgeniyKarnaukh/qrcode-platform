"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {changeRequest,readRequest} from "@/modules/pages/server";
import {isLabelId} from "@/modules/codes";
import {getHref} from "@/modules/i18n/server";
import {requestsAccount} from "./data";
export async function updateRequest(id:string,status:"open"|"done"|"delete"){
 const [account,to]=await Promise.all([requestsAccount(),getHref()]);
 if(!isLabelId(id)||!["open","done","delete"].includes(status)||!await readRequest(account,id))return;
 await changeRequest(account,id,status);
 revalidatePath("/[lang]/dashboard/requests","page");
 revalidatePath("/[lang]/dashboard/requests/[id]","page");
 redirect(to("/dashboard/requests"));
}
