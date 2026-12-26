import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/auth/server";
import { getAccountContext, hasPermission, listClients, listOpenTransfers } from "@/modules/workspaces/server";
import { getOrganizedCode, listCodeLabels, shortLinkPartsFor } from "@/modules/codes/server";
import { hostedContentFor, isLabelId, parseCodeFilters } from "@/modules/codes";
import { getCodeStats } from "@/modules/analytics/server";
import { listActiveHosts } from "@/modules/domains/server";
import { loadDesigns } from "@/modules/files/server";
import { parseQrStyle } from "@/modules/qr-render";
import { getHref, getLocale, getMessages } from "@/modules/i18n/server";
import { format, formatDate, plural } from "@/modules/i18n";
import { requestOrigin } from "@/app/_lib/origin";
import { inputFromHosted } from "@/app/_lib/hosted-input";
import { seoMetadata } from "@/app/_lib/seo";
import { AccountHeader } from "@/app/_components/account/account-header";
import { SiteFooter } from "@/app/_components/site-chrome";
import { Icon } from "@/app/_components/icon";
import { accountHeading } from "@/app/_components/chrome-classes";
import siteCopy from "@/messages/site";
import dashboardCopy from "@/messages/dashboard";
import teamCopy from "@/messages/dashboard-team";
import domainCopy from "@/messages/domains";
import generatorCopy from "@/messages/generator";
import analyticsCopy from "@/messages/analytics";
import kitCopy from "@/messages/brand-kits";
import styleCopy from "@/messages/code-style";
import { CodeDetail } from "./code-detail";
import { DesignEditor } from "../../design-editor";

export function generateMetadata() { return seoMetadata("/dashboard/codes/[id]"); }

export default async function CodePage({ params, searchParams }: PageProps<"/[lang]/dashboard/codes/[id]">) {
  const { dashboardUi: t } = await getMessages(siteCopy);
  return <div className="flex flex-col bg-white">
    <div className="min-h-dvh">
      <Suspense fallback={<><AccountHeader active="codes" loading /><div className="mx-auto max-w-[900px] px-5 pt-5 sm:px-8 sm:pt-10"><p className="text-muted">{t.loading}</p></div></>}>
        <Detail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
    <SiteFooter languages />
  </div>;
}

async function Detail({ params, searchParams }: Pick<PageProps<"/[lang]/dashboard/codes/[id]">, "params" | "searchParams">) {
  const [{ id }, query, user, to, locale] = await Promise.all([params, searchParams, getCurrentUser(), getHref(), getLocale()]);
  const path = to(`/dashboard/codes/${id}`);
  const filters = parseCodeFilters(query);
  const qs = new URLSearchParams();
  if (filters.q) qs.set("q", filters.q);
  if (filters.folder) qs.set("folder", filters.folder);
  if (filters.tag) qs.set("tag", filters.tag);
  if (filters.status !== "all") qs.set("status", filters.status);
  if (isLabelId(query.client)) qs.set("client", query.client);
  const suffix = qs.size ? `?${qs}` : "";
  const back = to("/dashboard") + suffix;
  const codeHref = path + suffix;
  const designHref = path + "?" + new URLSearchParams({ ...Object.fromEntries(qs), design: "1" });
  if (!user) redirect(`${to("/login")}?next=${encodeURIComponent(query.design === "1" ? designHref : codeHref)}`);
  if (!isLabelId(id)) notFound();
  const account = await getAccountContext(user.id, user.email);
  if (!hasPermission(account, "codes.read")) notFound();
  const code = await getOrganizedCode(account.accountId, id);
  if (!code) notFound();
  const [site, t, team, domains, generator, analytics, design, kitMessages, labels, clients, transfers, hosts, origin, designs, stats] = await Promise.all([
    getMessages(siteCopy), getMessages(dashboardCopy), getMessages(teamCopy), getMessages(domainCopy), getMessages(generatorCopy),
    getMessages(analyticsCopy), getMessages(styleCopy), getMessages(kitCopy), listCodeLabels(account.accountId), listClients(account, { includeArchived: true }),
    listOpenTransfers(account), listActiveHosts(account.accountId), requestOrigin(), loadDesigns([code.style]), getCodeStats(account.accountId, id, 30),
  ]);
  const copy = site.dashboardUi;
  const styles = parseQrStyle(designs[0]);
  const parts = shortLinkPartsFor(origin, code);
  const working = code.status === "active" || code.status === "archived";
  const editable = hasPermission(account, "codes.edit") && working;
  const designing = query.design === "1" && editable;
  const transfer = transfers.find(x => x.codeId === id);
  const clientOptions = clients.ok ? clients.clients.map(({ id, name, archived }) => ({ id, name, archived })) : [];
  const client = clientOptions.find(c => c.id === code.clientId);
  const hosted = code.contentType === "url" ? null : hostedContentFor(code.contentType, code.destination);
  const name = code.name ?? code.slug;
  const parent = designing ? { text: name, href: codeHref } : { text: copy.title, href: back };
  return <>
    <AccountHeader active="codes" parent={parent} />
    <main data-testid={`code-details-${id}`} data-code-id={id} data-slug={code.slug} data-status={code.status}
      className="mx-auto w-full max-w-[900px] px-5 pt-4 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
      <Link href={parent.href} data-testid="code-back" className="mb-3 hidden min-h-11 items-center gap-1 font-medium text-muted no-underline sm:inline-flex"><Icon name="chevron-left" />{parent.text}</Link>
      {designing ? <>
        <h1 className={`${accountHeading} mb-6`}>{t.designTitle}</h1>
        <DesignEditor codeId={id} qrText={parts.qrText} style={styles} t={design} dashboard={t} codeHref={codeHref} kitMessages={kitMessages} />
      </> : <CodeDetail key={id}
        code={{ id, slug: code.slug, name: code.name, destination: code.destination, status: code.status, ...parts,
          style: styles, createdAt: code.createdAt, content: hosted ? inputFromHosted(hosted) : undefined,
          scans: { label: code.analyticsEnabled ? plural(locale, stats?.stats.total ?? 0, analytics.compactScanPeriod) : analytics.cardCountingOff,
            href: to(`/dashboard/scans/${id}`), summary: "", linkText: analytics.cardStats } }}
        assigned={{ folderId: code.folderId, folderName: code.folderName, tagIds: code.tagIds, tagNames: code.tagNames }} labels={labels}
        client={{ current: code.clientId, name: client?.name, options: clientOptions, included: clients.ok && clients.included }}
        hosts={hosts} currentHost={code.linkHost}
        transfer={transfer ? { id: transfer.id, text: format(team.pendingTransfer, { email: transfer.toEmail, date: formatDate(locale, transfer.expiresAt) }) } : undefined}
        transferable={working && hasPermission(account, "codes.transfer") && !transfer}
        editable={editable} copy={copy} t={t} team={team} domains={domains} generator={generator} design={design}
        pictureAlt={format(copy.codeAlt, { link: parts.link })} designHref={designHref}
        designSaved={query.designSaved === "1"} />}
    </main>
  </>;
}
