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
import safetyMessages from "@/messages/safety";
import {requestOrigin} from "@/app/_lib/origin";
import {AccountHeader} from "@/app/_components/account/account-header";
import {Icon} from "@/app/_components/icon";
import {accountHeading,accountPrimary} from "@/app/_components/chrome-classes";
import {PageEditor} from "./editor";
export function generateMetadata(){return seoMetadata("/dashboard/codes/[id]/page");}
export default function EditorPage({params,searchParams}:PageProps<"/[lang]/dashboard/codes/[id]/page">){
  return <div className="min-h-dvh bg-white"><Suspense fallback={<AccountHeader active="codes" loading/>}><Editor params={params} searchParams={searchParams}/></Suspense></div>;
}
async function Editor({params,searchParams}:Pick<PageProps<"/[lang]/dashboard/codes/[id]/page">,"params"|"searchParams">){
  const [{id},user,to,locale,t,m,safety,origin,query]=await Promise.all([params,getCurrentUser(),getHref(),getLocale(),getMessages(editorMessages),getMessages(pageMessages),getMessages(safetyMessages),requestOrigin(),searchParams]);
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
  const back=to(`/dashboard/codes/${id}`),backText=code.name||code.slug;
  // Both settings and the plan note lead back to the code. On a phone the link stands in the header, as on the code's page.
  const header=<AccountHeader active="codes" backLink={<a href={back} data-testid="account-back" className="inline-flex min-h-11 min-w-0 items-center gap-1 pr-2 font-medium text-muted no-underline hover:text-ink sm:hidden"><Icon name="chevron-left" className="size-[22px]"/><span className="line-clamp-1 [overflow-wrap:anywhere]">{backText}</span></a>}/>;
  const pricing=to("/pricing");
  const title=purpose==="news"?t.purpose.newsTitle:purpose==="form"?t.row.form:t.purpose.tile[purpose];
  if(purpose==="form"&&!forms||purpose==="book"&&!booking)notFound();
  if(purpose==="form"&&!formIncluded||purpose==="book"&&!bookIncluded)return <>{header}<main data-testid="purpose-plan" className="mx-auto w-full max-w-[1000px] px-4 pb-12 pt-5 sm:px-8"><a href={back} className="mb-3 hidden min-h-11 items-center gap-1 text-muted no-underline sm:inline-flex"><Icon name="chevron-left"/>{backText}</a><h1 className={accountHeading}>{title}</h1><p className="mt-3 mb-2 text-muted">{t.purpose.hint[purpose]}</p><p className="mb-6">{t.purpose.planText}</p><a href={pricing} className={`${accountPrimary} max-sm:w-full`}>{conn.seePrices}</a></main></>;
  const form=formIncluded?await editorForm(id,account.accountId):null;
  const calendar=bookIncluded?await calendarSummary(account.accountId):null;
  const bookCopy=await getMessages(bookingMessages);
  const initial={...data,content:toPurpose(data.content,settings.form,settings.booking,purpose)};
  return <>{header}<PageEditor calendarReady={calendar?.status==="on"&&!!calendar.settings} bookCopy={bookCopy} bookingEnabled={bookIncluded} initialBooking={settings.booking} conn={conn} forms={formIncluded} initialForm={form} initialPayment={settings.payment} purpose={purpose} current={current} keptLink={code.destination??""} pricing={pricing} id={id} slug={code.slug} initial={initial} locale={locale} origin={pageOrigin()} branded={!can(entitlements,"white_label")} link={shortLinkPartsFor(origin,code).link} t={t} m={m} unsafe={safety.unsafeLink} back={back} backText={backText}/></>;
}
