import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { listUsersForAdmin } from "@/modules/auth/server";
import { format } from "@/modules/i18n";
import { AdminPage, fieldClass, formatWhen, Pager, pageNumber, searchValue, tableClass, tableScrollClass } from "../_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin/users");
}

const PER_PAGE = 50;

export default function AdminUsersPage({ searchParams }: PageProps<"/[lang]/admin/users">) {
  return (
    <AdminPage section="users">
      {async ({ t }) => {
        const sp = await searchParams;
        const search = searchValue(sp.q);
        const page = pageNumber(sp.page);
        const { users, total } = await listUsersForAdmin({ search, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
        const u = t.users;
        const qs = (p: number) => `/admin/users?${new URLSearchParams({ ...(search && { q: search }), page: String(p) })}`;
        return (
          <>
            <h1 className="font-display text-3xl font-semibold">{u.title}</h1>
            <form className="flex flex-wrap gap-2" action="/admin/users">
              <input name="q" defaultValue={search} placeholder={u.searchPlaceholder} aria-label={u.searchPlaceholder} className={`${fieldClass} min-w-0 flex-[1_1_14rem]`} />
              <button type="submit" className={quietLinkClass}>
                <Icon name="search" />{t.codes.search}
              </button>
            </form>
            <p className="text-sm text-muted">{format(u.total, { count: total })}</p>
            {users.length === 0 ? (
              <p className="text-muted">{u.empty}</p>
            ) : (
              <div className={tableScrollClass} role="region" aria-label={u.title} tabIndex={0} data-testid="admin-table">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>{u.email}</th>
                      <th>{u.joined}</th>
                      <th>{u.lastSignIn}</th>
                      <th>{u.codes}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} data-testid={`admin-row-${user.id}`}>
                        <td className="whitespace-nowrap" data-testid="admin-email">{user.email}</td>
                        <td className="whitespace-nowrap">{formatWhen(user.createdAt)}</td>
                        <td className="whitespace-nowrap">{user.lastSignInAt ? formatWhen(user.lastSignInAt) : u.never}</td>
                        <td className="whitespace-nowrap" data-testid="admin-link-cell">
                          <Link href={`/admin/codes?owner=${user.id}`} className={`${quietLinkClass} relative min-h-0! whitespace-nowrap align-middle after:absolute after:-inset-y-2.5 after:inset-x-0`} data-testid="admin-link">{user.codeCount}<Icon name="chevron-right" /></Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={t.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
