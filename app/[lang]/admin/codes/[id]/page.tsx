import pageMessages from "@/messages/page";
import { getPage,pageDestinationLinks } from "@/modules/pages/server";
import { accountHeading, accountField, accountQuiet, quietLinkClass } from "@/app/_components/chrome-classes";
import { Facts } from "../../_lib/list";
import { SheetTrigger } from "../../_lib/action-sheet";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUserEmails } from "@/modules/auth/server";
import { listOrdersForAdmin } from "@/modules/billing/server";
import { getCodeForModeration, shortLinkFor } from "@/modules/codes/server";
import { format, formatPrice } from "@/modules/i18n";
import { threatLabel } from "@/modules/safety";
import { latestPauses, listActionsForCode, listChecksForCode, listReports } from "@/modules/safety/server";
import { requestOrigin } from "@/app/_lib/origin";
import { checkLinkNowAction, pauseCodeAction, restoreCodeAction } from "../../actions";
import { AdminPage, formatWhen, Notice } from "../../_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin/codes/[id]");
}

export default function AdminCodePage({ params, searchParams }: PageProps<"/[lang]/admin/codes/[id]">) {
  return (
    <AdminPage section="codes">
      {async ({ t }) => {
        const [{ id }, sp] = await Promise.all([params, searchParams]);
        if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
        const code = await getCodeForModeration(id);
        if (!code) notFound();
        const [emails, orders, reports, checks, actions, pauses, origin] = await Promise.all([
          getUserEmails([code.ownerId ?? ""]),
          code.ownerId ? listOrdersForAdmin({ userId: code.ownerId, limit: 50 }) : Promise.resolve({ orders: [], total: 0 }),
          listReports({ status: "all", codeId: code.id }),
          listChecksForCode(code.id),
          listActionsForCode(code.id),
          latestPauses([code.id]),
          requestOrigin(),
        ]);
        const actorEmails = await getUserEmails(actions.map((a) => a.actorId ?? ""));
        const content = code.contentType === "page" ? await getPage(code.id, code.name ?? code.slug) : null;
        const links = content ? await pageDestinationLinks(code) : [];
        const p = pageMessages.en;
        const c = t.code;
        const pause = pauses.get(code.id);
        const reasonText = { report: c.reasonReport, link_check: c.reasonLinkCheck, manual: c.reasonManual };
        const working = code.status === "active" || code.status === "archived";
        const codeOrders = orders.orders.filter((o) => o.codeId === code.id || o.quantity > 1);

        return (
          <>
            <Link href="/admin/codes" className={quietLinkClass + " -mb-3"}>← {t.nav.codes}</Link>
            <h1 className={accountHeading}>{code.slug}</h1>
            {code.name && <p className="-mt-3 text-muted [overflow-wrap:anywhere]">{code.name}</p>}
            <Notice value={sp.notice} t={t.notices} />
            <p data-testid="admin-code-status" className={working ? "font-semibold text-evergreen" : "font-semibold text-alert"}>{t.status[code.status]}</p>
            {code.status === "blocked" && pause && <p className="text-alert [overflow-wrap:anywhere]">{format(c.pausedWhy, { reason: reasonText[pause.reason] })}{pause.note ? ` · ${pause.note}` : ""}</p>}
            <Facts facts={[
              { label: c.shortLink, value: shortLinkFor(origin, code) },
              { label: c.opens, value: content ? p.kind : code.destination, testId: "admin-destination" },
              ...(content ? [
                { label: p.admin.name, value: content.name },
                { label: p.admin.text, value: content.text },
                { label: p.admin.note, value: content.note },
                { label: p.admin.link, value: links.map(link=>link.destination).join(" · ") },
                { label: p.admin.phone, value: content.phone },
                { label: p.admin.email, value: content.email },
                { label: p.admin.address, value: content.address },
                { label: p.admin.look, value: content.color + " · " + (content.cover.kind === "art" ? content.cover.id : content.cover.file) },
              ] : []),
              { label: c.owner, value: code.ownerId ? <Link href={`/admin/codes?owner=${code.ownerId}`}>{emails.get(code.ownerId) ?? code.ownerId}</Link> : "—", testId: "admin-email" },
              { label: c.paidAt, value: formatWhen(code.paidAt) },
              { label: c.created, value: formatWhen(code.createdAt) },
            ]} />
            <div className="flex flex-wrap items-center gap-3">
              {working && <SheetTrigger title={t.panel.pauseQuestion} label={t.panel.pauseCode} action={pauseCodeAction} testId="admin-code-pause" sheetId="admin-code-sheet" confirm={t.panel.pauseCode} close={t.panel.keep} danger>
                <p className="text-muted">{c.pauseHelp}</p><input type="hidden" name="codeId" value={code.id} /><label className="flex flex-col gap-1">{t.panel.why}<input data-sheet-focus name="note" required maxLength={2000} className={accountField} /></label>
              </SheetTrigger>}
              {code.status === "blocked" && <SheetTrigger title={t.panel.restoreQuestion} label={t.panel.restore} action={restoreCodeAction} testId="admin-code-restore" sheetId="admin-code-sheet" confirm={t.panel.restore} close={t.panel.close}>
                <input type="hidden" name="codeId" value={code.id} /><label className="flex flex-col gap-1">{t.panel.whatChecked}<input data-sheet-focus name="note" required maxLength={2000} className={accountField} /></label>
              </SheetTrigger>}
              {(content ? links.length>0 : code.destination) && <form action={checkLinkNowAction}><input type="hidden" name="codeId" value={code.id} /><button data-testid="admin-code-check" className={accountQuiet} type="submit">{t.panel.checkLink}</button></form>}
            </div>
            <Section title={c.reports} empty={reports.length === 0}>
              {reports.map((r) => (
                <li key={r.id}>
                  {formatWhen(r.createdAt)} · {t.categories[r.category]} · {r.status}
                  {r.details ? ` · ${r.details}` : ""}
                </li>
              ))}
            </Section>
            <Section title={c.checks} empty={checks.length === 0}>
              {checks.map((k, i) => <li key={i} className={k.verdict === "unsafe" ? "text-alert" : ""}>{formatWhen(k.checkedAt)} · {t.checkVerdict[k.verdict]}{k.threats.length ? ` · ${k.threats.map(threatLabel).join(", ")}` : ""} · {k.context}</li>)}
            </Section>
            <Section title={c.log} empty={actions.length === 0}>
              {actions.map((a) => (
                <li key={a.id}>
                  {formatWhen(a.createdAt)} · {a.action} · {reasonText[a.reason]} ·{" "}
                  {a.actorId ? format(c.by, { who: actorEmails.get(a.actorId) ?? a.actorId }) : c.automatic}
                  {a.note ? ` · ${a.note}` : ""}
                </li>
              ))}
            </Section>
            <Section title={c.orders} empty={codeOrders.length === 0}>
              {codeOrders.map((o) => (
                <li key={o.id}>
                  {formatWhen(o.createdAt)} · {o.sku} ×{o.quantity} ·{" "}
                  {o.amountTotal != null ? formatPrice("en", o.amountTotal, (o.currency ?? "eur").toUpperCase()) : "—"} ·{" "}
                  {t.orders.statuses[o.status]} · {o.livemode ? t.orders.live : t.orders.test}
                </li>
              ))}
            </Section>
          </>
        );
      }}
    </AdminPage>
  );
}

function Section({ title, empty, children }: { title: string; empty: boolean; children: React.ReactNode }) {
  if (empty) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="border-t border-line text-[15px] [&>li]:border-b [&>li]:border-line [&>li]:py-3.5 [&>li]:[overflow-wrap:anywhere]">{children}</ul>
    </section>
  );
}
