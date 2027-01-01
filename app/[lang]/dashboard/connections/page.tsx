import {seoMetadata} from "@/app/_lib/seo";
import {Suspense} from "react";
import {notFound,redirect} from "next/navigation";
import {AccountHeader} from "@/app/_components/account/account-header";
import {AccountPage} from "@/app/_components/account/account-page";
import {accountHeading,accountPrimary} from "@/app/_components/chrome-classes";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext} from "@/modules/workspaces/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {connectionNav,listConnections,crmEnabled,enabledCalendars,calendarSummary} from "@/modules/connections/server";
import {getHref,getMessages,getLocale} from "@/modules/i18n/server";
import {crmServices,isCrmService} from "@/modules/connections";
import requestsCopy from "@/messages/requests";
import copy from "@/messages/connections";
import siteCopy from "@/messages/site";
import bookingCopy from "@/messages/booking";
import {firstEditablePage,getPage,nextPageBooking,bookingWhen} from "@/modules/pages/server";
import {CalendarConnections} from "./calendar";
import {Connections} from "./connections";
export function generateMetadata(){return seoMetadata("/dashboard/connections");}
export default function Page({searchParams}:PageProps<"/[lang]/dashboard/connections">){return <AccountPage><Suspense fallback={<AccountHeader active="connections" loading/>}><Content searchParams={searchParams}/></Suspense></AccountPage>;}
async function Content({searchParams}:{searchParams:PageProps<"/[lang]/dashboard/connections">["searchParams"]}){
 const [user,to,t,locale,site,requests,query]=await Promise.all([getCurrentUser(),getHref(),getMessages(copy),getLocale(),getMessages(siteCopy),getMessages(requestsCopy),searchParams]);
 if(!user)redirect(to("/login")+"?next="+encodeURIComponent(to("/dashboard/connections")));
 const account=await getAccountContext(user.id,user.email);
 if(!connectionNav(account))notFound();
 const included=can(await getEntitlements(account.accountId),"connections");
 const rows=included?await listConnections(account):[];
 const services=crmServices.filter(crmEnabled);
 const providers=enabledCalendars(account.accountId);
 const calendar=providers.length?await calendarSummary(account.accountId):null;
 const first=included&&providers.length?await firstEditablePage(account):null;
 const hours=first?(await getPage(first)).hours:null;
 const booking=await getMessages(bookingCopy);
 const next=calendar?await nextPageBooking(account):null;
 const initial=typeof query.crm==="string"&&isCrmService(query.crm)&&services.includes(query.crm)&&typeof query.result==="string"&&["connected","denied","expired"].includes(query.result)?{service:query.crm,result:query.result}:undefined;
 return <><AccountHeader active="connections"/><main data-testid="connections" className="mx-auto w-full min-w-0 max-w-[824px] space-y-5 px-5 pt-5 pb-8 sm:px-8 sm:pt-14 sm:pb-16">
 <h1 className={accountHeading}>{t.title}</h1>
 {included?<><p className="text-muted">{t.intro}</p><Connections rows={rows} t={t} close={site.dashboardUi.close} locale={locale} services={services} labels={requests.column} initial={initial} calendarRows={providers.length>0&&<CalendarConnections providers={providers} current={calendar} canConfigure={included} initialHours={hours} nextBooking={next?bookingWhen(next,locale):null} locale={locale} t={booking} c={t} close={site.dashboardUi.close} result={typeof query.calendar==="string"&&typeof query.result==="string"?query.result:undefined}/>}/></>:<><p>{t.inPlans}</p><a className={accountPrimary} href={to("/pricing")}>{t.seePrices}</a>{calendar&&<CalendarConnections providers={providers} current={calendar} canConfigure={false} initialHours={null} nextBooking={next?bookingWhen(next,locale):null} locale={locale} t={booking} c={t} close={site.dashboardUi.close}/>}</>}
 </main></>;
}
