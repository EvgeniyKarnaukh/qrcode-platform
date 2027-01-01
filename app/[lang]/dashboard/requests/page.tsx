import {Suspense} from "react";
import {AccountHeader} from "@/app/_components/account/account-header";
import {AccountPage} from "@/app/_components/account/account-page";
import {seoMetadata} from "@/app/_lib/seo";
import {requestsAccount} from "./data";
import {listPageBookings,bookingWhen} from "@/modules/pages/server";
import {getMessages,getLocale,getHref} from "@/modules/i18n/server";
import bookingCopy from "@/messages/booking";
import requestsCopy from "@/messages/requests";
import {Icon} from "@/app/_components/icon";
import {RequestsList} from "./list";
export function generateMetadata(){return seoMetadata("/dashboard/requests");}
export default function Page({searchParams}:PageProps<"/[lang]/dashboard/requests">){return <AccountPage><Suspense fallback={<AccountHeader active="requests" loading/>}><Content searchParams={searchParams}/></Suspense></AccountPage>;}
async function Content({searchParams}:{searchParams:PageProps<"/[lang]/dashboard/requests">["searchParams"]}){
 const [account,query]=await Promise.all([requestsAccount(),searchParams]);
 const [bookings,t,lang,to,requests]=await Promise.all([listPageBookings(account),getMessages(bookingCopy),getLocale(),getHref(),getMessages(requestsCopy)]);
 return <><AccountHeader active="requests"/><main className="mx-auto w-full max-w-[824px] px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16"><RequestsList account={account} query={query}/>{bookings.length>0&&<section className="mt-8 space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{t.owner.calendar}</h2><a className="underline min-h-11 flex items-center" href={to("/dashboard/requests/export")+"?kind=bookings"}>{requests.download}</a></div>{bookings.map(r=><article key={r.id} data-testid="request-booking" className="flex items-start gap-3 border-b border-line py-3"><Icon name="calendar"/><div className="min-w-0 break-words"><strong>{r.service.name} · {r.page_name}</strong><p>{bookingWhen(r,lang)} · {r.time_zone}</p><p>{r.name} · {r.email}</p>{r.status==="cancelled"&&<p>{t.manage.cancelled}</p>}</div></article>)}</section>}</main></>;
}
