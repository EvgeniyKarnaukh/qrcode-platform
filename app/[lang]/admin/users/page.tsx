import { accountHeading } from "@/app/_components/chrome-classes";
import { AdminList, Search } from "../_lib/list";
import { seoMetadata } from "@/app/_lib/seo";
import { listUsersForAdmin } from "@/modules/auth/server";
import { plural } from "@/modules/i18n";
import { AdminPage, formatWhen, Pager, pageNumber, searchValue } from "../_lib/frame";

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
            <h1 className={accountHeading}>{u.title}</h1>
            <Search path="/admin/users" q={search} placeholder={u.searchPlaceholder} find={t.panel.find} />
            <p className="text-[15px] text-muted">{plural("en", total, t.panel.usersCount)}</p>
            {users.length ? <AdminList close={t.panel.close} rows={users.map(user => ({ id: user.id, first: user.email, firstTest: "admin-email", second: plural("en", user.codeCount, t.panel.codesCount), facts: [{ label: u.email, value: user.email, testId: "admin-email" }, { label: u.joined, value: formatWhen(user.createdAt) }, { label: u.lastSignIn, value: user.lastSignInAt ? formatWhen(user.lastSignInAt) : t.panel.never }, { label: u.codes, value: user.codeCount }], action: { href: `/admin/codes?owner=${user.id}`, label: t.panel.seeCodes } }))} /> : <p className="text-muted">{u.empty}</p>}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={t.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
