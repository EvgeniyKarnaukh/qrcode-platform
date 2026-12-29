import {readPageImage} from "@/modules/files/server";
import {connection} from "next/server";
export async function GET(_request:Request,{params}:RouteContext<"/api/pages/files/[id]">){
  await connection();
  const image=await readPageImage((await params).id);
  if(!image) return new Response(null,{status:404});
  return new Response(image.bytes,{headers:{"Content-Type":image.type,"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"}});
}
