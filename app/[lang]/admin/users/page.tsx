import type { Metadata } from "next";
import Link from "next/link";
import { listUsersForAdmin } from "@/modules/auth/server";
import { format } from "@/modules/i18n";
import adminMessages from "@/messages/admin";
import { AdminPage, fieldClass, formatWhen, Pager, pageNumber, searchValue, smallButton, tableClass } from "../_lib/frame";

export const metadata: Metadata = { title: adminMessages.en.metaTitle, robots: { index: false, follow: false } };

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
              <input name="q" defaultValue={search} placeholder={u.searchPlaceholder} className={`${fieldClass} min-w-64 flex-1`} />
              <button type="submit" className={smallButton}>
                {t.codes.search}
              </button>
            </form>
            <p className="text-sm text-muted">{format(u.total, { count: total })}</p>
            {users.length === 0 ? (
              <p className="text-muted">{u.empty}</p>
            ) : (
              <div className="overflow-x-auto rounded-card border border-line bg-surface">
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
                      <tr key={user.id}>
                        <td className="break-all">{user.email}</td>
                        <td className="whitespace-nowrap">{formatWhen(user.createdAt)}</td>
                        <td className="whitespace-nowrap">{user.lastSignInAt ? formatWhen(user.lastSignInAt) : u.never}</td>
                        <td>
                          <Link href={`/admin/codes?owner=${user.id}`}>{user.codeCount}</Link>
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
