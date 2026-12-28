import pageMessages from "@/messages/page";
import { accountHeading } from "@/app/_components/chrome-classes";
import { AdminList, Search, Filters } from "../_lib/list";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { getUserEmails } from "@/modules/auth/server";
import { listCodesForAdmin, type Code } from "@/modules/codes/server";
import { plural, format } from "@/modules/i18n";
import { AdminPage, Pager, pageNumber, searchValue } from "../_lib/frame";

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
        const ownerEmail = ownerId ? (await getUserEmails([ownerId])).get(ownerId) ?? ownerId : null;
        const c = t.codes;
        const qs = (p: number) =>
          `/admin/codes?${new URLSearchParams({ ...(search && { q: search }), ...(status !== "all" && { status }), ...(ownerId && { owner: ownerId }), page: String(p) })}`;
        return (
          <>
            <h1 className={accountHeading}>{c.title}</h1>
            {ownerEmail && <p className="text-muted [overflow-wrap:anywhere]">{format(t.panel.ofOwner, { email: ownerEmail })} · <Link href="/admin/codes">{t.panel.showAll}</Link></p>}
            <Search path="/admin/codes" q={search} placeholder={c.searchPlaceholder} find={t.panel.find} hidden={{ ...(status !== "all" && { status }), ...(ownerId && { owner: ownerId }) }} />
            <Filters label={c.status} items={["all", ...STATUSES].map(s => ({ label: s === "all" ? t.panel.all : t.status[s as Code["status"]], current: s === status, href: "/admin/codes?" + new URLSearchParams({ ...(search && { q: search }), ...(ownerId && { owner: ownerId }), ...(s !== "all" && { status: s }) }) }))} />
            <p className="text-[15px] text-muted">{plural("en", total, t.panel.codesCount)}</p>
            {codes.length ? <AdminList close={t.panel.close} rows={codes.map(code => ({ id: code.id, first: code.name || code.slug, second: code.contentType === "page" ? pageMessages.en.kind : (code.destination ?? "—").replace(/^https:\/\//, ""), secondTest: "admin-destination", right: t.status[code.status], rightTest: "admin-code-status", tone: code.status === "active" || code.status === "archived" ? "text-evergreen" : "text-alert", href: `/admin/codes/${code.id}` }))} /> : <p className="text-muted">{c.empty}</p>}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={c} />
          </>
        );
      }}
    </AdminPage>
  );
}
