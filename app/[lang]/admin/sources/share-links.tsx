"use client";

import { useState, useTransition } from "react";
import { Sheet } from "@/app/_components/account/sheet";
import { accountField, accountPrimary, accountQuiet } from "@/app/_components/chrome-classes";
import { CHANNELS } from "@/modules/marketing";
import { makeLink, archiveLink } from "./actions";
import type { sourceCopy } from "@/messages/found/admin";

type Copy = typeof sourceCopy;
type LinkRow = { id: string; name: string; channel: keyof typeof CHANNELS; url: string; archived: boolean; qr: string | null };

export function ShareLinks({ links, t }: { links: LinkRow[]; t: Copy }) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState("");
  return <section className="flex flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-2xl font-semibold">{t.links}</h2>
      <button data-testid="source-add-link" className={accountPrimary} type="button" onClick={() => { setError(false); setOpen(true); }}>{t.add}</button>
    </div>
    {!links.length && <p className="text-muted">{t.empty}</p>}
    {links.map(link => <div data-testid="source-share-link" key={link.id} className="flex flex-col gap-2 border-b border-line py-3">
      <div className="font-semibold [overflow-wrap:anywhere]">{link.name}</div>
      <p className="text-sm text-muted">{t.channels[link.channel]}{link.archived ? " · " + t.archived : ""}</p>
      <p className="text-sm [overflow-wrap:anywhere]">{link.url}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG from the pure QR renderer; no optimization/network needed. */}
      {link.qr && <img alt={t.qr} width={128} height={128} src={link.qr} />}
      <div className="flex flex-wrap gap-2">
        <button data-testid="source-copy" type="button" className={accountQuiet} onClick={async () => { try { await navigator.clipboard.writeText(link.url); setCopied(link.id); } catch { /* browser denied access */ } }}>{copied === link.id ? t.copied : t.copy}</button>
        {!link.archived && <button data-testid="source-archive" type="button" className={accountQuiet} disabled={busy} onClick={() => start(async () => { await archiveLink(link.id); })}>{t.archive}</button>}
      </div>
    </div>)}
    <Sheet open={open} onClose={() => setOpen(false)} label={t.add} testId="source-link-sheet" busy={busy}>
      <h2 className="font-display text-2xl font-semibold">{t.add}</h2>
      <form className="flex flex-col gap-3" action={form => start(async () => {
        setError(false);
        if (await makeLink(form)) setOpen(false); else setError(true);
      })}>
        <label className="flex flex-col gap-1">{t.name}<input data-testid="source-name" name="name" required maxLength={100} placeholder={t.namePlaceholder} className={accountField} /></label>
        <label className="flex flex-col gap-1">{t.channel}<select data-testid="source-channel" name="channel" className={accountField}>{Object.keys(CHANNELS).map(key => <option key={key} value={key}>{t.channels[key as keyof typeof CHANNELS]}</option>)}</select></label>
        <label className="flex flex-col gap-1">{t.path}<input data-testid="source-path" name="path" required maxLength={120} defaultValue="/" className={accountField} /></label>
        {error && <p role="alert" className="text-alert">{t.error}</p>}
        <button data-testid="source-create" className={accountPrimary} disabled={busy}>{t.create}</button>
        <button type="button" className={accountQuiet} disabled={busy} onClick={() => setOpen(false)}>{t.close}</button>
      </form>
    </Sheet>
  </section>;
}
