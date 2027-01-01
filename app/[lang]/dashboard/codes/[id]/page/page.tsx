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
import {getEditablePage,editorForm,pageFormsEnabled,editorBooking} from "@/modules/pages/server";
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
export default function EditorPage({params}:PageProps<"/[lang]/dashboard/codes/[id]/page">){
  return <div className="min-h-dvh bg-white"><Suspense fallback={<AccountHeader active="codes" loading/>}><Editor params={params}/></Suspense></div>;
}
async function Editor({params}:{params:Promise<{lang:string;id:string}>}){
  const [{id},user,to,locale,t,m,s,safety,origin]=await Promise.all([params,getCurrentUser(),getHref(),getLocale(),getMessages(editorMessages),getMessages(pageMessages),getMessages(siteMessages),getMessages(safetyMessages),requestOrigin()]);
  if(!user)redirect(`${to("/login")}?next=${encodeURIComponent(to(`/dashboard/codes/${id}/page`))}`);
  if(!isLabelId(id))notFound();
  const account=await getAccountContext(user.id,user.email);
  if(!hasPermission(account,"codes.edit"))notFound();
  const code=await getOrganizedCode(account.accountId,id);
  if(!code||code.contentType!=="page"||!["active","archived"].includes(code.status))notFound();
  const [data,entitlements]=await Promise.all([getEditablePage(id,code.name??code.slug),getEntitlements(account.accountId)]);
  const forms=pageFormsEnabled(),included=can(entitlements,"page_form");
  const form=forms&&included?await editorForm(id,account.accountId):null;
  const booking=connectionsEnabled()&&can(entitlements,"page_booking")?await editorBooking(id,account.accountId):null;
  const calendar=can(entitlements,"page_booking")?await calendarSummary(account.accountId):null;
  const bookCopy=await getMessages(bookingMessages);
  const conn=await getMessages(connectionMessages);
  return <><AccountHeader active="codes"/><PageEditor calendarReady={calendar?.status==="on"&&!!calendar.settings} bookCopy={bookCopy} bookingEnabled={connectionsEnabled()&&can(entitlements,"page_booking")} initialBooking={booking} conn={conn} forms={forms} initialForm={form} pricing={to("/pricing")} id={id} slug={code.slug} initial={data} locale={locale} origin={pageOrigin()} branded={!can(entitlements,"white_label")} link={shortLinkPartsFor(origin,code).link} t={t} m={m} unsafe={safety.unsafeLink} back={to(`/dashboard/codes/${id}`)} backText={s.dashboardUi.title}/></>;
}
