import {Suspense} from "react";
import {AccountHeader} from "@/app/_components/account/account-header";
import {seoMetadata} from "@/app/_lib/seo";
import {requestsAccount} from "./data";
import {RequestsList} from "./list";
export function generateMetadata(){return seoMetadata("/dashboard/requests");}
export default function Page({searchParams}:PageProps<"/[lang]/dashboard/requests">){return <Suspense fallback={<AccountHeader active="requests" loading/>}><Content searchParams={searchParams}/></Suspense>;}
async function Content({searchParams}:{searchParams:PageProps<"/[lang]/dashboard/requests">["searchParams"]}){
 const [account,query]=await Promise.all([requestsAccount(),searchParams]);
 return <><AccountHeader active="requests"/><main className="mx-auto max-w-[1000px] px-4 py-6 sm:px-8"><RequestsList account={account} query={query}/></main></>;
}
