"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Icon } from "@/app/_components/icon";
import { accountField, accountPrimary, accountQuiet, accountSheetHeading } from "@/app/_components/chrome-classes";
import { Sheet } from "@/app/_components/account/sheet";
import { filtersActive, SEARCH_MAX_LENGTH, type CodeFilters, type CodeLabel } from "@/modules/codes";
import type { DashboardMessages } from "@/messages/dashboard";

export function ListControls({ filters, labels, href, t, clientFilter, count, credits, close }: {
  filters: CodeFilters; labels: CodeLabel[]; href: string; t: DashboardMessages;
  clientFilter?: { value: string; clients: { id: string; name: string }[]; label: string; all: string };
  count: { text: string; value: number }; credits?: { text: string; value: number }; close: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState({ ...filters, client: clientFilter?.value ?? "" });
  const [open, setOpen] = useState(filtersActive(filters) || Boolean(clientFilter?.value));
  const [sheet, setSheet] = useState(false);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const folders = labels.filter(l => l.kind === "folder").slice(0, 4);
  const clear = { q: "", folder: "", tag: "", client: "", status: "all" } as const;
  const filtered = filtersActive(values) || !!values.client;
  const chip = "min-h-11 cursor-pointer rounded-full bg-quiet px-3.5 max-sm:text-[15px] sm:px-4 font-medium [overflow-wrap:anywhere] aria-pressed:bg-ink aria-pressed:text-white";
  function update(next: typeof values, debounce = false) {
    setValues(next);
    if (timer.current) clearTimeout(timer.current);
    const navigate = () => {
      const q = new URLSearchParams();
      for (const key of ["q", "folder", "tag", "client"] as const) if (next[key].trim()) q.set(key, next[key].trim());
      if (next.status !== "all") q.set("status", next.status);
      start(() => router.replace(q.size ? `${href}?${q}` : href, { scroll: false }));
    };
    if (debounce) timer.current = setTimeout(navigate, 250);
    else navigate();
  }

  return <>
    <div className="flex min-w-0 items-center justify-between gap-2 text-[15px] text-muted">
      <div role="status" data-testid="code-results" data-count={count.value} className="min-w-0 [overflow-wrap:anywhere]">
        {count.text}{credits && <> · <span data-testid="credits-balance" data-balance={credits.value}>{credits.text}</span></>}
      </div>
      <button type="button" className="flex size-11 shrink-0 items-center justify-center sm:hidden" data-testid="search-toggle"
        aria-label={t.searchShort} aria-expanded={open} aria-controls="code-filters" onClick={() => setOpen(v => !v)}><Icon name="search" className="size-[23px]" /></button>
    </div>
    <div id="code-filters" className={`${open ? "flex" : "hidden"} mt-2 min-w-0 flex-wrap items-center gap-2 sm:mt-5 sm:flex`}>
      <label className="relative min-w-0 flex-[1_1_240px]">
        <span className="sr-only">{t.search}</span>
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input data-testid="code-search" type="search" maxLength={SEARCH_MAX_LENGTH} className={`${accountField} pl-10!`}
          placeholder={t.searchPlaceholder} value={values.q} onChange={e => update({ ...values, q: e.target.value }, true)} />
      </label>
      <div className="flex min-w-0 flex-wrap gap-1.5 sm:gap-2">
        <button data-testid="chip-all" type="button" className={chip} aria-pressed={!filtered} onClick={() => update(clear)}>{t.allCodes}</button>
        {folders.map(f => <button key={f.id} data-testid="chip-folder" type="button" className={chip}
          aria-pressed={values.folder === f.id} onClick={() => update({ ...values, folder: values.folder === f.id ? "" : f.id })}>{f.name}</button>)}
        <button data-testid="chip-archived" type="button" className={chip} aria-pressed={values.status === "archived"}
          onClick={() => update({ ...values, status: values.status === "archived" ? "all" : "archived" })}>{t.archived}</button>
        <button data-testid="chip-filters" type="button" className={chip} aria-haspopup="dialog" aria-expanded={sheet}
          aria-pressed={!!(values.tag || values.client || values.status === "current" || (values.folder && !folders.some(f => f.id === values.folder)))}
          onClick={() => setSheet(true)}>{t.filters}</button>
      </div>
    </div>
    <Sheet open={sheet} onClose={() => setSheet(false)} label={t.filters} testId="filters-sheet">
      <h2 className={accountSheetHeading}>{t.filters}</h2>
      <div className="flex min-w-0 flex-col gap-3" aria-busy={pending}>
        {(["folder", "tag"] as const).map(kind => <label key={kind} className="flex flex-col gap-1 font-medium">
          {kind === "folder" ? t.folderFilter : t.tagFilter}
          <select data-testid={`filter-${kind}`} className={accountField} value={values[kind]}
            onChange={e => update({ ...values, [kind]: e.target.value })}>
            <option value="">{kind === "folder" ? t.allFolders : t.allTags}</option>
            {values[kind] && !labels.some(l => l.id === values[kind] && l.kind === kind) && <option value={values[kind]}>{t.unavailable}</option>}
            {labels.filter(l => l.kind === kind).map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>)}
        {clientFilter && <label className="flex flex-col gap-1 font-medium">{clientFilter.label}
          <select data-testid="filter-client" className={accountField} value={values.client} onChange={e => update({ ...values, client: e.target.value })}>
            <option value="">{clientFilter.all}</option>
            {values.client && !clientFilter.clients.some(c => c.id === values.client) && <option value={values.client}>{t.unavailable}</option>}
            {clientFilter.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>}
        <label className="flex flex-col gap-1 font-medium">{t.statusFilter}
          <select data-testid="filter-status" className={accountField} value={values.status} onChange={e => update({ ...values, status: e.target.value as CodeFilters["status"] })}>
            <option value="all">{t.allStatuses}</option><option value="current">{t.current}</option><option value="archived">{t.archived}</option>
          </select>
        </label>
        <button type="button" className={accountPrimary} onClick={() => setSheet(false)}>{close}</button>
        <button data-testid="clear-filters" type="button" className={accountQuiet} onClick={() => update(clear)}>{t.clear}</button>
      </div>
    </Sheet>
  </>;
}

export function NewCode({ t, close, one, many, pack, credit, large = false }: {
  t: DashboardMessages; close: string; one?: string; many?: string; pack?: { href: string; label: string }; credit?: string; large?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const cls = `${accountPrimary} ${large ? "min-h-14" : "max-sm:px-4"} shrink-0`;
  const content = <><Icon name="plus" />{t.newCode}</>;
  if (!one && !many) return null;
  if (!one || !many) return <Link data-testid="new-code" data-account-main-button href={one ?? many!} className={cls}>{content}</Link>;
  return <>
    <button type="button" data-testid="new-code" data-account-main-button className={cls} aria-haspopup="dialog" aria-expanded={open}
      onClick={() => setOpen(true)}>{content}</button>
    <Sheet open={open} onClose={() => setOpen(false)} label={t.newCode} testId="new-code-sheet">
      <h2 className={accountSheetHeading}>{t.newCode}</h2>
      <div className="divide-y divide-line">
        {([{ href: one, id: "new-one-code", title: t.oneCode, text: t.oneCodeText }, { href: many, id: "make-account-codes", title: t.manyCodes, text: t.manyCodesText }]).map(item =>
          <Link href={item.href} key={item.id} data-testid={item.id} className="flex min-h-16 items-center gap-3 py-3 no-underline">
            <span className="flex flex-1 flex-col"><span className="font-semibold">{item.title}</span><span className="text-[15px] text-muted">{item.text}</span></span><Icon name="chevron-right" className="text-muted" />
          </Link>)}
      </div>
      {credit && <p className="text-[15px] text-muted">{credit}<br/>{t.creditNote}</p>}
      {pack && <Link data-testid="buy-code-packs" href={pack.href} className="min-h-11 font-medium text-evergreen-deep">{pack.label}</Link>}
      <button type="button" className={accountQuiet} onClick={() => setOpen(false)}>{close}</button>
    </Sheet>
  </>;
}
