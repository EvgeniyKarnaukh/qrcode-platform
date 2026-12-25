import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { getUserEmails } from "@/modules/auth/server";
import { listCodesForAdmin, type Code } from "@/modules/codes/server";
import { format } from "@/modules/i18n";
import { AdminPage, fieldClass, formatWhen, Pager, pageNumber, searchValue, tableClass, tableScrollClass } from "../_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin/codes");
}

const STATUSES: Code["status"][] = ["active", "archived", "blocked", "refunded", "disputed", "pending_payment"];
const PER_PAGE = 50;

export default function AdminCodesPage({ searchParams }: PageProps<"/[lang]/admin/codes">) {
  return (
    <AdminPage section="codes">
      {async ({ t }) => {
        const sp = await searchParams;
        const search = searchValue(sp.q);
        const status = STATUSES.find((s) => s === sp.status) ?? "all";
        const ownerId = typeof sp.owner === "string" && /^[0-9a-f-]{36}$/i.test(sp.owner) ? sp.owner : undefined;
        const page = pageNumber(sp.page);
        const { codes, total } = await listCodesForAdmin({ search, status, ownerId, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
        const emails = await getUserEmails(codes.map((c) => c.ownerId ?? ""));
        const c = t.codes;
        const qs = (p: number) =>
          `/admin/codes?${new URLSearchParams({ ...(search && { q: search }), ...(status !== "all" && { status }), ...(ownerId && { owner: ownerId }), page: String(p) })}`;
        return (
          <>
            <h1 className="font-display text-3xl font-semibold">{c.title}</h1>
            <form className="flex flex-wrap gap-2" action="/admin/codes">
              <input name="q" defaultValue={search} placeholder={c.searchPlaceholder} aria-label={c.searchPlaceholder} className={`${fieldClass} min-w-0 flex-[1_1_14rem]`} />
              <select name="status" defaultValue={status} aria-label={c.allStatuses} className={fieldClass}>
                <option value="all">{c.allStatuses}</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t.status[s]}
                  </option>
                ))}
              </select>
              {ownerId ? <input type="hidden" name="owner" value={ownerId} /> : null}
              <button type="submit" className={quietLinkClass}>
                <Icon name="search" />{c.search}
              </button>
            </form>
            <p className="text-sm text-muted">{format(c.total, { count: total })}</p>
            {codes.length === 0 ? (
              <p className="text-muted">{c.empty}</p>
            ) : (
              <div className={tableScrollClass} role="region" aria-label={c.title} tabIndex={0} data-testid="admin-table">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>{c.slug}</th>
                      <th>{c.opens}</th>
                      <th>{c.owner}</th>
                      <th>{c.status}</th>
                      <th>{c.created}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.map((code) => (
                      <tr key={code.id} data-testid={`admin-row-${code.id}`}>
                        <td className="font-mono" data-testid="admin-link-cell">
                          <Link href={`/admin/codes/${code.id}`} className={`${quietLinkClass} relative min-h-0! whitespace-nowrap align-middle after:absolute after:-inset-y-2.5 after:inset-x-0`} data-testid="admin-link">{code.slug}<Icon name="chevron-right" /></Link>
                          {code.name ? <div className="font-sans text-sm text-muted">{code.name}</div> : null}
                        </td>
                        <td className="whitespace-nowrap" data-testid="admin-destination">{code.destination}</td>
                        <td className="whitespace-nowrap" data-testid="admin-email">{code.ownerId ? (emails.get(code.ownerId) ?? "—") : "—"}</td>
                        <td className="whitespace-nowrap" data-testid="admin-code-status">
                          <span className={code.status === "active" || code.status === "archived" ? "" : "font-medium text-alert"}>
                            {t.status[code.status]}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">{formatWhen(code.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={c} />
          </>
        );
      }}
    </AdminPage>
  );
}
