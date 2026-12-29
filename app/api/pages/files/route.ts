import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {requestOrigin} from "@/app/_lib/origin";
import {uploadPageImage} from "@/modules/files/server";
export async function POST(request:Request){
  const user=await getCurrentUser();
  if(!user) return Response.json({error:"failed"},{status:401});
  const account=await getAccountContext(user.id,user.email);
  if(!hasPermission(account,"codes.edit")||request.headers.get("origin")!==await requestOrigin()) return Response.json({error:"failed"},{status:403});
  const kind=new URL(request.url).searchParams.get("kind");
  if(kind!=="cover"&&kind!=="logo") return Response.json({error:"photoType"},{status:400});
  const size=Number(request.headers.get("content-length"));
  if(!size||size>(kind==="cover"?200_000:60_000)) return Response.json({error:"photoSize"},{status:400});
  try{
    return Response.json(await uploadPageImage(account.accountId,kind,new Uint8Array(await request.arrayBuffer())));
  }catch{return Response.json({error:"failed"},{status:503});}
}
