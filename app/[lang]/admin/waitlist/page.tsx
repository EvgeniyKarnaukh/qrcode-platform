import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { listWaitlist } from "@/modules/admin/server";
import { format } from "@/modules/i18n";
import { AdminPage, fieldClass, formatWhen, Pager, pageNumber, searchValue, tableClass, tableScrollClass } from "../_lib/frame";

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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display text-3xl font-semibold">{w.title}</h1>
              {total > 0 ? (
                <Link href="/admin/waitlist/export" prefetch={false} className={quietLinkClass}>
                  <Icon name="download" />{w.export}
                </Link>
              ) : null}
            </div>
            <form className="flex flex-wrap gap-2" action="/admin/waitlist">
              <input name="q" defaultValue={search} placeholder={t.users.searchPlaceholder} aria-label={t.users.searchPlaceholder} className={`${fieldClass} min-w-0 flex-[1_1_14rem]`} />
              <button type="submit" className={quietLinkClass}>
                <Icon name="search" />{t.codes.search}
              </button>
            </form>
            {missing ? <p className="text-muted">{w.missing}</p> : <p className="text-sm text-muted">{format(w.total, { count: total })}</p>}
            {!missing && rows.length === 0 ? <p className="text-muted">{w.empty}</p> : null}
            {rows.length > 0 ? (
              <div className={tableScrollClass} role="region" aria-label={w.title} tabIndex={0} data-testid="admin-table">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>{w.email}</th>
                      <th>{w.plan}</th>
                      <th>{w.company}</th>
                      <th>{w.joined}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} data-testid={`admin-row-${r.id}`}>
                        <td className="whitespace-nowrap" data-testid="admin-email">{r.email}</td>
                        <td>
                          {r.plan}
                          {r.period ? ` · ${r.period}` : ""}
                        </td>
                        <td>{r.company ?? "—"}</td>
                        <td className="whitespace-nowrap">{formatWhen(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={t.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
