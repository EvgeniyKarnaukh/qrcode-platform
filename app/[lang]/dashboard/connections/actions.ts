"use server";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext} from "@/modules/workspaces/server";
import {createConnection,replaceConnection,deleteConnection,revealConnection,testConnection,listConnections,connectSalesforce} from "@/modules/connections/server";
import {revalidatePath} from "next/cache";
async function account(){
 const user=await getCurrentUser();return user?getAccountContext(user.id,user.email):null;
}
export async function connect(url:string){
 try{const a=await account();if(!a)return null;const id=await createConnection(a,url);if(id)revalidatePath("/[lang]/dashboard/connections","page");return id;}catch{return null;}
}
export async function disconnect(id:string){
 try{const a=await account();if(!a)return false;const ok=await deleteConnection(a,id);if(ok)revalidatePath("/[lang]/dashboard/connections","page");return ok;}catch{return false;}
}
export async function showSecret(id:string){
 try{const a=await account();return a?revealConnection(a,id):null;}catch{return null;}
}
export async function sendTest(id:string){
 try{
  const a=await account();if(!a)return {ok:false};
  const ok=await testConnection(a,id);
  // Refresh only the tested row, not the route containing the open modal.
  const row=await listConnections(a).then(rows=>rows.find(r=>r.id===id)).catch(()=>undefined);
  return {ok,row};
 }catch{return {ok:false};}
}

export async function changeAddress(id:string,url:string){
 try{const a=await account();if(!a)return false;const ok=await replaceConnection(a,id,url);if(ok)revalidatePath("/[lang]/dashboard/connections","page");return ok;}catch{return false;}
}

export async function connectSalesforceAction(org:string){
 try{const a=await account();if(!a)return null;const id=await connectSalesforce(a,org);if(id)revalidatePath("/[lang]/dashboard/connections","page");return id;}catch{return null;}
}
export async function calendarListAction(){try{const a=await account();return a?await (await import("@/modules/connections/server")).calendarChoices(a):[];}catch{return [];}}
export async function calendarSaveAction(settings:unknown){try{const a=await account();if(!a)return false;const ok=await (await import("@/modules/connections/server")).saveCalendarSettings(a,settings);if(ok)revalidatePath("/[lang]/dashboard/connections","page");return ok;}catch{return false;}}
export async function calendarDisconnectAction(){try{const a=await account();if(!a)return false;const ok=await (await import("@/modules/connections/server")).disconnectCalendar(a);if(ok)revalidatePath("/[lang]/dashboard/connections","page");return ok;}catch{return false;}}
