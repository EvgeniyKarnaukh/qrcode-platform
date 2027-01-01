import {Suspense} from "react";
import {notFound} from "next/navigation";
import {getCodeBySlug} from "@/modules/codes/server";
import {getPage,workingPage} from "@/modules/pages/server";
import {getHref,getMessages} from "@/modules/i18n/server";
import {format} from "@/modules/i18n";
import {seoMetadata} from "@/app/_lib/seo";
import pageCopy from "@/messages/page";
import seoCopy from "@/messages/seo";
export function generateMetadata(){return seoMetadata("/form-privacy/[slug]");}
export default function Page({params}:PageProps<"/[lang]/form-privacy/[slug]">){return <Suspense><Content params={params}/></Suspense>;}
async function Content({params}:{params:Promise<{lang:string;slug:string}>}){
 const [{slug},to,t,s]=await Promise.all([params,getHref(),getMessages(pageCopy),getMessages(seoCopy)]);
 if(!/^[a-z0-9-]{1,48}$/i.test(slug))notFound();
 const code=await getCodeBySlug(slug.toLowerCase());if(!workingPage(code))notFound();
 const c=await getPage(code.id,code.name??slug),v=t.formPrivacy;
 return <main className="mx-auto w-full max-w-xl space-y-5 px-5 py-10 [overflow-wrap:anywhere]"><h1 className="text-2xl font-bold">{v.title}</h1><p>{format(v.who,{name:c.name})}</p><p>{v.why}</p><p>{format(v.how,{name:c.name})}</p><p>{format(v.delete,{name:c.name})}</p><address className="not-italic">{c.name}{c.email&&<p>{c.email}</p>}{c.phone&&<p>{c.phone}</p>}{c.address&&<p>{c.address}</p>}</address><p><a className="underline" href={to("/support")}>{s["/support"].title}</a></p><p><a className="underline" href={to("/privacy")}>{s["/privacy"].title}</a></p></main>;
}
