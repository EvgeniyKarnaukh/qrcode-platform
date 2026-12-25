import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getCurrentAdmin, type CurrentUser } from "@/modules/auth/server";
import { getMessages } from "@/modules/i18n/server";
import messages, { type AdminMessages } from "@/messages/admin";
import { LogoMark } from "@/app/_components/site-chrome";

export type AdminSection = keyof AdminMessages["nav"];
const SECTIONS: { id: AdminSection; path: string }[] = [
  { id: "overview", path: "/admin" },
  { id: "reports", path: "/admin/reports" },
  { id: "codes", path: "/admin/codes" },
  { id: "orders", path: "/admin/orders" },
  { id: "invoices", path: "/admin/invoices" },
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
    <Suspense fallback={<div className="min-h-screen bg-ground" />}>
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
    <div className="flex min-h-screen flex-col bg-ground">
      <header className="border-b border-line bg-surface print:hidden">
        <nav aria-label="Admin" className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-2 px-4 py-3">
          <Link href="/admin" className="mr-4 flex items-center gap-2 text-ink no-underline">
            <LogoMark />
            <span className="font-display font-semibold">{t.brand}</span>
          </Link>
          {SECTIONS.map((s) => (
            <Link
              key={s.id}
              href={s.path}
              aria-current={s.id === section ? "page" : undefined}
              className="rounded-control px-3 py-2 font-medium text-ink no-underline hover:bg-ground aria-[current=page]:bg-evergreen-soft aria-[current=page]:text-evergreen-deep"
            >
              {t.nav[s.id]}
            </Link>
          ))}
          <span className="ml-auto max-w-full overflow-x-auto whitespace-nowrap text-sm text-muted" data-testid="admin-nav-email" tabIndex={0}>{admin.email}</span>
          <Link href="/" className={quietLinkClass}>
            {t.nav.site}<Icon name="chevron-right" />
          </Link>
        </nav>
      </header>
      <main data-testid="admin-main" className="mx-auto flex w-full min-w-0 max-w-[1280px] flex-col gap-3.5 px-4 py-6 sm:gap-6 sm:py-8 print:max-w-none print:p-0">{body}</main>
    </div>
  );
}

export const cardClass = "rounded-card border border-line bg-surface p-4";
export const tableScrollClass = "min-w-0 max-w-full overflow-x-auto rounded-card border border-line bg-surface";
export const tableClass = "w-full border-collapse text-left text-[15px] [&_td]:border-t [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_th]:px-3 [&_th]:py-2 [&_th]:text-sm [&_th]:font-medium [&_th]:text-muted";
export const smallButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-line-strong bg-surface px-4 text-sm font-medium text-ink no-underline hover:border-ink disabled:opacity-50";
export const dangerButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-alert bg-surface px-4 text-sm font-semibold text-alert hover:bg-alert-soft disabled:opacity-50";
export const fieldClass = "min-h-10 rounded-control border border-line-strong bg-surface px-3 text-[15px]";

export function formatWhen(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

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
        <Link className={quietLinkClass} href={baseHref(page - 1)}>
          <Icon name="chevron-right" className="rotate-180" />{t.prev}
        </Link>
      ) : null}
      <span className="self-center text-sm text-muted">
        {page} / {last}
      </span>
      {page < last ? (
        <Link className={quietLinkClass} href={baseHref(page + 1)}>
          {t.next}<Icon name="chevron-right" />
        </Link>
      ) : null}
    </div>
  );
}

export function Notice({ value, t }: { value: string | string[] | undefined; t: AdminMessages["notices"] }) {
  if (typeof value !== "string" || !(value in t)) return null;
  const key = value as keyof AdminMessages["notices"];
  const bad = key === "failed" || key === "edge-failed" || key === "note-required" || key === "not-working";
  return (
    <p role="status" className={`rounded-control px-4 py-3 font-medium ${bad ? "bg-alert-soft text-alert" : "bg-evergreen-soft text-evergreen-deep"}`}>
      {t[key]}
    </p>
  );
}
