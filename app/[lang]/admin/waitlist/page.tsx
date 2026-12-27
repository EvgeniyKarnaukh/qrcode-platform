import { accountHeading, quietLinkClass } from "@/app/_components/chrome-classes";
import { AdminList, Search } from "../_lib/list";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { listWaitlist } from "@/modules/admin/server";
import { plural } from "@/modules/i18n";
import { AdminPage, formatWhen, Pager, pageNumber, searchValue } from "../_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin/waitlist");
}

const PER_PAGE = 100;

export default function AdminWaitlistPage({ searchParams }: PageProps<"/[lang]/admin/waitlist">) {
  return (
    <AdminPage section="waitlist">
      {async ({ t }) => {
        const sp = await searchParams;
        const search = searchValue(sp.q);
        const page = pageNumber(sp.page);
        const { rows, total, missing } = await listWaitlist({ search, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
        const w = t.waitlist;
        const qs = (p: number) => `/admin/waitlist?${new URLSearchParams({ ...(search && { q: search }), page: String(p) })}`;
        return (
          <>
            <h1 className={accountHeading}>{w.title}</h1>
            <Search path="/admin/waitlist" q={search} placeholder={t.users.searchPlaceholder} find={t.panel.find} />
            {missing ? <p className="text-muted">{w.missing}</p> : <div className="flex items-center justify-between gap-2"><p className="text-[15px] text-muted">{plural("en", total, t.panel.peopleCount)}</p>{total > 0 && <Link href="/admin/waitlist/export" prefetch={false} className={quietLinkClass}>{t.panel.downloadCsv}</Link>}</div>}
            {rows.length ? <AdminList close={t.panel.close} rows={rows.map(r => ({ id: r.id, first: r.email, firstTest: "admin-email", second: `${r.plan} · ${formatWhen(r.createdAt)}`, facts: [{ label: w.email, value: r.email, testId: "admin-email" }, { label: w.plan, value: [r.plan, r.period].filter(Boolean).join(" · ") }, { label: w.company, value: r.company ?? "—" }, { label: w.joined, value: formatWhen(r.createdAt) }] }))} /> : !missing && <p className="text-muted">{w.empty}</p>}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={t.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
