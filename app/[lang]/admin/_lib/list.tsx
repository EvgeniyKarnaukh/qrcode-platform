"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Sheet } from "@/app/_components/account/sheet";
import { accountField, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { Icon } from "@/app/_components/icon";

export type Fact = { label: string; value: ReactNode; testId?: string };
export function Facts({ facts }: { facts: Fact[] }) {
  return <dl className="border-t border-line">{facts.map((f, index) => <div key={index} className="grid min-w-0 grid-cols-[fit-content(45%)_minmax(0,1fr)] gap-3 border-b border-line py-3.5">
    <dt className="text-muted [overflow-wrap:anywhere]">{f.label}</dt><dd data-testid={f.testId} className="text-right font-semibold [overflow-wrap:anywhere]">{f.value}</dd>
  </div>)}</dl>;
}
export function Search({ path, q, placeholder, find, hidden = {} }: { path: string; q: string; placeholder: string; find: string; hidden?: Record<string, string> }) {
  return <form action={path} className="relative min-w-0" role="search">
    {Object.entries(hidden).map(([name,value]) => <input key={name} type="hidden" name={name} value={value} />)}
    <input key={q} type="search" name="q" defaultValue={q} aria-label={placeholder} placeholder={placeholder} className={accountField + " pr-14"} />
    <button type="submit" aria-label={find} className="absolute right-1 top-1.5 flex size-11 cursor-pointer items-center justify-center text-muted"><Icon name="search" /></button>
  </form>;
}
export function Filters({ items, label }: { items: { href: string; label: string; current: boolean }[]; label: string }) {
  return <nav aria-label={label} className="flex min-w-0 gap-4 overflow-x-auto [scrollbar-width:none]">{items.map(i => <Link key={i.href} href={i.href} aria-current={i.current ? "page" : undefined} className="flex min-h-11 shrink-0 items-center border-b-2 border-transparent text-[15px] text-muted no-underline aria-[current=page]:border-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink">{i.label}</Link>)}</nav>;
}
export type ListItem = { id: string; first: ReactNode; second: ReactNode; right?: ReactNode; tone?: string; href?: string; facts?: Fact[]; action?: { href: string; label: string }; firstTest?: string; secondTest?: string; rightTest?: string; report?: boolean };
const rowClass = "flex min-h-16 w-full min-w-0 items-center gap-3 border-b border-line py-3 text-left text-ink no-underline";
export function AdminList({ rows, close }: { rows: ListItem[]; close: string }) {
  const [selected, setSelected] = useState<ListItem | null>(null);
  return <><ul data-testid="admin-list" className="border-t border-line">{rows.map(row => {
    const contents = <><span className="min-w-0 flex-1"><span data-testid={row.firstTest ?? "admin-first"} className="block truncate font-semibold">{row.first}</span><span data-testid={row.secondTest ?? "admin-second"} className="block truncate text-[15px] text-muted">{row.second}</span></span>
      {row.right != null && <span data-testid={row.rightTest ?? "admin-right"} className={`max-w-[45%] shrink-0 truncate text-[15px] font-semibold ${row.tone ?? ""}`}>{row.right}</span>}</>;
    return <li key={row.id} data-testid={row.report ? `admin-report-${row.id}` : `admin-row-${row.id}`}>{row.href
      ? <Link data-testid="admin-link" href={row.href} className={rowClass}>{contents}</Link>
      : <button type="button" className={rowClass + " cursor-pointer"} onClick={() => setSelected(row)}>{contents}</button>}</li>;
  })}</ul>
  {selected && <Sheet open onClose={() => setSelected(null)} label={String(selected.first)} testId="admin-sheet">
    <h2 data-testid={selected.firstTest} className={accountSheetHeading}>{selected.first}</h2>
    <Facts facts={selected.facts ?? []} />
    {selected.action && <Link data-testid="admin-link" className={accountPrimary} href={selected.action.href} onClick={() => setSelected(null)}>{selected.action.label}</Link>}
    <button type="button" className={accountQuiet} onClick={() => setSelected(null)}>{close}</button>
  </Sheet>}</>;
}
