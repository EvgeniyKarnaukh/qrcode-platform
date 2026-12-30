import {seoMetadata} from "@/app/_lib/seo";
import {Suspense} from "react";
import {notFound,redirect} from "next/navigation";
import {AccountHeader} from "@/app/_components/account/account-header";
import {accountHeading,accountPrimary} from "@/app/_components/chrome-classes";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext} from "@/modules/workspaces/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {connectionNav,listConnections} from "@/modules/connections/server";
import {getHref,getMessages,getLocale} from "@/modules/i18n/server";
import copy from "@/messages/connections";
import siteCopy from "@/messages/site";
import {Connections} from "./connections";
export function generateMetadata(){return seoMetadata("/dashboard/connections");}
export default function Page(){return <Suspense fallback={<AccountHeader active="connections" loading/>}><Content/></Suspense>;}
async function Content(){
 const [user,to,t,locale,site]=await Promise.all([getCurrentUser(),getHref(),getMessages(copy),getLocale(),getMessages(siteCopy)]);
 if(!user)redirect(to("/login")+"?next="+encodeURIComponent(to("/dashboard/connections")));
 const account=await getAccountContext(user.id,user.email);
 if(!connectionNav(account))notFound();
 const included=can(await getEntitlements(account.accountId),"connections");
 const rows=included?await listConnections(account):[];
 return <><AccountHeader active="connections"/><main data-testid="connections" className="mx-auto max-w-[824px] space-y-5 px-5 pb-16 pt-6 sm:px-8 sm:pt-14">
 <h1 className={accountHeading}>{t.title}</h1>
 {included?<><p className="text-muted">{t.intro}</p><Connections rows={rows} t={t} close={site.dashboardUi.close} locale={locale}/></>:<><p>{t.inPlans}</p><a className={accountPrimary} href={to("/pricing")}>{t.seePrices}</a></>}
 </main></>;
}
