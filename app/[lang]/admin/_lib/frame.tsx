import { sourceCopy } from "@/messages/found/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getCurrentAdmin, type CurrentUser } from "@/modules/auth/server";
import { getMessages } from "@/modules/i18n/server";
import messages, { type AdminMessages } from "@/messages/admin";
import { format } from "@/modules/i18n";
import { AdminNav } from "./nav";
import { accountQuiet } from "@/app/_components/chrome-classes";
import { LogoMark } from "@/app/_components/site-chrome";

export type AdminSection = keyof AdminMessages["nav"] | "sources";
const SECTIONS: { id: AdminSection; path: string }[] = [
  { id: "overview", path: "/admin" },
  { id: "reports", path: "/admin/reports" },
  { id: "codes", path: "/admin/codes" },
  { id: "orders", path: "/admin/orders" },
  { id: "sources", path: "/admin/sources" },
  { id: "invoices", path: "/admin/invoices" },
  { id: "cancellations", path: "/admin/cancellations" },
  { id: "users", path: "/admin/users" },
  { id: "waitlist", path: "/admin/waitlist" },
];

/**
 * Every admin page renders through this. The check runs on each request inside the
 * page itself (not only in a layout), and anyone who is not an admin gets a 404.
 * Admin pages are English-only, so links are plain paths.
 */
export function AdminPage({
  section,
  children,
}: {
  section: AdminSection;
  children: (ctx: { admin: CurrentUser; t: AdminMessages }) => Promise<ReactNode>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <Guarded section={section} render={children} />
    </Suspense>
  );
}

async function Guarded({
  section,
  render,
}: {
  section: AdminSection;
  render: (ctx: { admin: CurrentUser; t: AdminMessages }) => Promise<ReactNode>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) notFound();
  const t = await getMessages(messages);
  const body = await render({ admin, t });
  return (
    <div lang="en" className="flex min-h-screen min-w-0 flex-col bg-white">
      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex h-[60px] max-w-[1280px] min-w-0 items-center gap-3 px-5 sm:px-8">
          <Link href="/" aria-label={t.nav.site} className="flex min-h-11 shrink-0 items-center [&>svg]:size-8"><LogoMark /></Link>
          <AdminNav label={t.panel.navLabel}>
            {SECTIONS.map(s => <Link key={s.id} href={s.path} aria-current={s.id === section ? "page" : undefined}
              className="flex h-[60px] shrink-0 items-center border-b-2 border-transparent px-[11px] text-[15px] font-semibold text-muted no-underline aria-[current=page]:border-ink aria-[current=page]:text-ink sm:px-3.5">{s.id === "sources" ? sourceCopy.title : t.nav[s.id]}</Link>)}
          </AdminNav>
        </div>
      </header>
      <main data-testid="admin-main" lang="en" className={`mx-auto flex w-full min-w-0 flex-col gap-5 px-5 py-5 sm:px-8 sm:pt-14 sm:pb-16 print:max-w-none print:p-0 ${section === "overview" ? "max-w-[964px]" : "max-w-[824px]"}`}>{body}</main>
      <div className={`mx-auto mt-auto w-full px-5 pb-8 text-[15px] text-muted [overflow-wrap:anywhere] sm:px-8 print:hidden ${section === "overview" ? "max-w-[964px]" : "max-w-[824px]"}`}>
        <span data-testid="admin-nav-email">{format(t.panel.signedInAs, { email: admin.email })}</span>{" · "}
        <Link href="/">{t.nav.site}</Link>
      </div>
    </div>
  );
}

export { formatWhen } from "./time";

export function searchValue(v: string | string[] | undefined): string {
  return typeof v === "string" ? v.slice(0, 200) : "";
}

export function pageNumber(v: string | string[] | undefined): number {
  const n = Number(typeof v === "string" ? v : 1);
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
}

export function Pager({ page, total, perPage, baseHref, t }: { page: number; total: number; perPage: number; baseHref: (p: number) => string; t: AdminMessages["codes"] }) {
  const last = Math.max(1, Math.ceil(total / perPage));
  if (last === 1) return null;
  return (
    <div className="flex gap-3">
      {page > 1 ? (
        <Link className={accountQuiet} href={baseHref(page - 1)}>
          {t.prev}
        </Link>
      ) : null}
      <span className="self-center text-sm text-muted">
        {page} / {last}
      </span>
      {page < last ? (
        <Link className={accountQuiet} href={baseHref(page + 1)}>
          {t.next}
        </Link>
      ) : null}
    </div>
  );
}

export function Notice({ value, t }: { value: string | string[] | undefined; t: AdminMessages["notices"] }) {
  if (typeof value !== "string" || !Object.hasOwn(t, value)) return null;
  const key = value as keyof AdminMessages["notices"];
  const bad = key === "failed" || key === "edge-failed" || key === "note-required" || key === "not-working";
  return (
    <p role="status" className={`text-[15px] font-medium ${bad ? "text-alert" : "text-ink"}`}>
      {t[key]}
    </p>
  );
}
