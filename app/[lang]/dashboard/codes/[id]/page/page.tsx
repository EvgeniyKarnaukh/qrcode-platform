import {currentPurpose,toPurpose,isPagePurpose,endedNewsLink} from "@/modules/pages";
import {pagePurposeSettings} from "@/modules/pages/server";
import {seoMetadata} from "@/app/_lib/seo";
import {pageOrigin} from "@/modules/pages/server";
import {getEntitlements} from "@/modules/entitlements/server";
import {can} from "@/modules/entitlements";
import {Suspense} from "react";
import {notFound,redirect} from "next/navigation";
import {getCurrentUser} from "@/modules/auth/server";
import {getAccountContext,hasPermission} from "@/modules/workspaces/server";
import {getOrganizedCode,shortLinkPartsFor} from "@/modules/codes/server";
import {isLabelId} from "@/modules/codes";
import {getEditablePage,editorForm,pageFormsEnabled} from "@/modules/pages/server";
import {getHref,getLocale,getMessages} from "@/modules/i18n/server";
import {connectionsEnabled,calendarSummary} from "@/modules/connections/server";
import bookingMessages from "@/messages/booking";
import connectionMessages from "@/messages/connections";
import editorMessages from "@/messages/page-editor";
import pageMessages from "@/messages/page";
import siteMessages from "@/messages/site";
import safetyMessages from "@/messages/safety";
import {requestOrigin} from "@/app/_lib/origin";
import {AccountHeader} from "@/app/_components/account/account-header";
import {PageEditor} from "./editor";
export function generateMetadata(){return seoMetadata("/dashboard/codes/[id]/page");}
export default function EditorPage({params,searchParams}:PageProps<"/[lang]/dashboard/codes/[id]/page">){
  return <div className="min-h-dvh bg-white"><Suspense fallback={<AccountHeader active="codes" loading/>}><Editor params={params} searchParams={searchParams}/></Suspense></div>;
}
async function Editor({params,searchParams}:Pick<PageProps<"/[lang]/dashboard/codes/[id]/page">,"params"|"searchParams">){
  const [{id},user,to,locale,t,m,s,safety,origin,query]=await Promise.all([params,getCurrentUser(),getHref(),getLocale(),getMessages(editorMessages),getMessages(pageMessages),getMessages(siteMessages),getMessages(safetyMessages),requestOrigin(),searchParams]);
  if(!user)redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/codes/${id}/page`)+(isPagePurpose(query.purpose)?"?purpose="+query.purpose:""))}`);
  if(!isLabelId(id))notFound();
  const account=await getAccountContext(user.id,user.email);
  if(!hasPermission(account,"codes.edit"))notFound();
  const code=await getOrganizedCode(account.accountId,id);
  if(!code||!["url","page"].includes(code.contentType)||!["active","archived"].includes(code.status))notFound();
  const [data,entitlements,settings,conn]=await Promise.all([getEditablePage(id,code.name??code.slug),getEntitlements(account.accountId),pagePurposeSettings(id,account.accountId),getMessages(connectionMessages)]);
  const forms=pageFormsEnabled(), booking=connectionsEnabled();
  const formIncluded=forms&&can(entitlements,"page_form"), bookIncluded=booking&&can(entitlements,"page_booking");
  const saved=currentPurpose(data.content,settings.form,settings.booking);
  const current=code.contentType==="url"||endedNewsLink(data.content,code.destination,new Date())?"link":saved;
  const purpose=isPagePurpose(query.purpose)?query.purpose:saved;
  const back=to(`/dashboard/codes/${id}`);
  const pricing=to("/pricing");
  const title=purpose==="news"?t.purpose.newsTitle:purpose==="form"?t.row.form:t.purpose.tile[purpose];
  if(purpose==="form"&&!forms||purpose==="book"&&!booking)notFound();
  if(purpose==="form"&&!formIncluded||purpose==="book"&&!bookIncluded)return <><AccountHeader active="codes"/><main className="mx-auto max-w-[760px] px-5 py-8"><a href={back} className="text-evergreen-deep">{s.dashboardUi.title}</a><h1 className="my-4 text-3xl font-semibold">{title}</h1><p className="mb-5">{t.purpose.planText}</p><a href={pricing} className="inline-flex min-h-12 items-center rounded-xl bg-evergreen px-5 font-semibold text-white">{conn.seePrices}</a></main></>;
  const form=formIncluded?await editorForm(id,account.accountId):null;
  const calendar=bookIncluded?await calendarSummary(account.accountId):null;
  const bookCopy=await getMessages(bookingMessages);
  const initial={...data,content:toPurpose(data.content,settings.form,settings.booking,purpose)};
  return <><AccountHeader active="codes"/><PageEditor calendarReady={calendar?.status==="on"&&!!calendar.settings} bookCopy={bookCopy} bookingEnabled={bookIncluded} initialBooking={settings.booking} conn={conn} forms={formIncluded} initialForm={form} initialPayment={settings.payment} purpose={purpose} current={current} keptLink={code.destination??""} pricing={pricing} id={id} slug={code.slug} initial={initial} locale={locale} origin={pageOrigin()} branded={!can(entitlements,"white_label")} link={shortLinkPartsFor(origin,code).link} t={t} m={m} unsafe={safety.unsafeLink} back={back} backText={s.dashboardUi.title}/></>;
}
