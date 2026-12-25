import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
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
import { AdminPage, cardClass, dangerButton, fieldClass, formatWhen, Notice, smallButton } from "../../_lib/frame";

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
        const c = t.code;
        const pause = pauses.get(code.id);
        const reasonText = { report: c.reasonReport, link_check: c.reasonLinkCheck, manual: c.reasonManual };
        const working = code.status === "active" || code.status === "archived";
        const codeOrders = orders.orders.filter((o) => o.codeId === code.id || o.quantity > 1);

        return (
          <>
            <Link href="/admin/codes" className={quietLinkClass}>
              <Icon name="chevron-right" className="rotate-180" />{c.back}
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-mono text-3xl font-semibold">{code.slug}</h1>
              <span className={`rounded-full px-3 py-1 font-medium ${working ? "bg-evergreen-soft text-evergreen-deep" : "bg-alert-soft text-alert"}`}>
                {t.status[code.status]}
              </span>
            </div>
            <Notice value={sp.notice} t={t.notices} />
            {code.status === "blocked" && pause ? (
              <p className="rounded-control bg-alert-soft px-4 py-3 text-alert">
                {format(c.pausedWhy, { reason: reasonText[pause.reason] })}
                {pause.note ? ` · ${pause.note}` : ""}
              </p>
            ) : null}

            <section className={`${cardClass} grid min-w-0 grid-cols-[max-content_1fr] gap-x-6 gap-y-2 overflow-x-auto`}>
              <span className="text-muted">{c.shortLink}</span>
              <span className="font-mono whitespace-nowrap">{shortLinkFor(origin, code)}</span>
              <span className="text-muted">{c.opens}</span>
              <span className="whitespace-nowrap">{code.destination}</span>
              <span className="text-muted">{c.owner}</span>
              <span className="whitespace-nowrap">
                {code.ownerId ? <Link href={`/admin/codes?owner=${code.ownerId}`} className={`${quietLinkClass} relative min-h-0! after:absolute after:-inset-y-2.5 after:inset-x-0`}>{emails.get(code.ownerId) ?? code.ownerId}<Icon name="chevron-right" /></Link> : "—"}
              </span>
              <span className="text-muted">{c.paidAt}</span>
              <span>{formatWhen(code.paidAt)}</span>
              <span className="text-muted">{c.created}</span>
              <span>{formatWhen(code.createdAt)}</span>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
              {working ? (
                <form action={pauseCodeAction} className={`${cardClass} flex flex-col gap-3 border-alert`}>
                  <h2 className="text-lg font-semibold">{c.pauseTitle}</h2>
                  <p className="text-sm text-muted">{c.pauseHelp}</p>
                  <input type="hidden" name="codeId" value={code.id} />
                  <input name="note" required maxLength={2000} placeholder={c.pauseNote} aria-label={c.pauseNote} className={fieldClass} />
                  <button type="submit" className={`${dangerButton} self-start`}>
                    {c.pause}
                  </button>
                </form>
              ) : null}
              {code.status === "blocked" ? (
                <form action={restoreCodeAction} className={`${cardClass} flex flex-col gap-3`}>
                  <h2 className="text-lg font-semibold">{c.restoreTitle}</h2>
                  <input type="hidden" name="codeId" value={code.id} />
                  <input name="note" required maxLength={2000} placeholder={c.restoreNote} aria-label={c.restoreNote} className={fieldClass} />
                  <button type="submit" className={`${smallButton} self-start`}>
                    {c.restore}
                  </button>
                </form>
              ) : null}
              {code.destination ? (
                <form action={checkLinkNowAction} className={`${cardClass} flex flex-col gap-3`}>
                  <h2 className="text-lg font-semibold">{c.checks}</h2>
                  <input type="hidden" name="codeId" value={code.id} />
                  <button type="submit" className={quietLinkClass}>
                    <Icon name="search" />{c.checkNow}
                  </button>
                  {checks.length === 0 ? <p className="text-sm text-muted">{c.none}</p> : null}
                  <ul className="flex flex-col gap-1 text-sm">
                    {checks.map((k, i) => (
                      <li key={i} className={k.verdict === "unsafe" ? "font-medium text-alert" : ""}>
                        {formatWhen(k.checkedAt)} · {t.checkVerdict[k.verdict]}
                        {k.threats.length ? ` · ${k.threats.map(threatLabel).join(", ")}` : ""} · {k.context}
                      </li>
                    ))}
                  </ul>
                </form>
              ) : null}
            </div>

            <Section title={c.reports} empty={reports.length === 0} none={c.none}>
              {reports.map((r) => (
                <li key={r.id}>
                  {formatWhen(r.createdAt)} · {t.categories[r.category]} · {r.status}
                  {r.details ? ` · ${r.details}` : ""}
                </li>
              ))}
            </Section>
            <Section title={c.log} empty={actions.length === 0} none={c.none}>
              {actions.map((a) => (
                <li key={a.id}>
                  {formatWhen(a.createdAt)} · {a.action} · {reasonText[a.reason]} ·{" "}
                  {a.actorId ? format(c.by, { who: actorEmails.get(a.actorId) ?? a.actorId }) : c.automatic}
                  {a.note ? ` · ${a.note}` : ""}
                </li>
              ))}
            </Section>
            <Section title={c.orders} empty={codeOrders.length === 0} none={c.none}>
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

function Section({ title, empty, none, children }: { title: string; empty: boolean; none: string; children: React.ReactNode }) {
  return (
    <section className={`${cardClass} flex flex-col gap-2`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {empty ? <p className="text-sm text-muted">{none}</p> : <ul className="flex flex-col gap-1 text-[15px]">{children}</ul>}
    </section>
  );
}
