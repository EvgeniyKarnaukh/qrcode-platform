"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import { LABEL_MAX_LENGTH, SEARCH_MAX_LENGTH, type CodeFilters, type CodeLabel, type CodeLabels, type LabelKind } from "@/modules/codes";
import type { DashboardMessages } from "@/messages/dashboard";
import { saveLabel, saveOrganization, type OrganizationState } from "./organization-actions";

export function CodeFilterBar({ filters, labels, href, t, clientFilter }: {
  filters: CodeFilters; labels: CodeLabel[]; href: string; t: DashboardMessages;
  clientFilter?: { value: string; clients: { id: string; name: string }[]; label: string; all: string };
}) {
  const router = useRouter();
  const [values, setValues] = useState({ ...filters, client: clientFilter?.value ?? "" });
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function update(next: CodeFilters & { client: string }, debounce = false) {
    setValues(next);
    if (timer.current) clearTimeout(timer.current);
    const navigate = () => {
      const query = new URLSearchParams();
      if (next.q.trim()) query.set("q", next.q.trim());
      if (next.folder) query.set("folder", next.folder);
      if (next.tag) query.set("tag", next.tag);
      if (next.client) query.set("client", next.client);
      if (next.status !== "all") query.set("status", next.status);
      startTransition(() => router.replace(query.size ? `${href}?${query}` : href, { scroll: false }));
    };
    if (debounce) timer.current = setTimeout(navigate, 250);
    else navigate();
  }

  return (
    <form action={href} method="get" onSubmit={(event) => { event.preventDefault(); update(values); }}
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4" aria-busy={pending}>
      <label className="flex flex-col gap-1 font-medium">
        {t.search}
        <input data-testid="code-search" name="q" type="search" maxLength={SEARCH_MAX_LENGTH}
          className={inputClass} value={values.q} placeholder={t.searchPlaceholder}
          onChange={(event) => update({ ...values, q: event.target.value }, true)} />
      </label>
      <div className="grid min-w-0 gap-3 sm:grid-cols-3">
        {(["folder", "tag"] as const).map((kind) => (
          <label key={kind} className="flex min-w-0 flex-col gap-1 font-medium">
            {kind === "folder" ? t.folderFilter : t.tagFilter}
            <select data-testid={`filter-${kind}`} name={kind} className={inputClass} value={values[kind]}
              onChange={(event) => update({ ...values, [kind]: event.target.value })}>
              <option value="">{kind === "folder" ? t.allFolders : t.allTags}</option>
              {values[kind] && !labels.some((label) => label.id === values[kind] && label.kind === kind) &&
                <option value={values[kind]}>{t.unavailable}</option>}
              {labels.filter((label) => label.kind === kind).map((label) => <option key={label.id} value={label.id}>{label.name}</option>)}
            </select>
          </label>
        ))}
        <label className="flex min-w-0 flex-col gap-1 font-medium">
          {t.statusFilter}
          <select data-testid="filter-status" name="status" className={inputClass} value={values.status}
            onChange={(event) => update({ ...values, status: event.target.value as CodeFilters["status"] })}>
            <option value="all">{t.allStatuses}</option>
            <option value="current">{t.current}</option>
            <option value="archived">{t.archived}</option>
          </select>
        </label>
      </div>
      {clientFilter && <label className="flex min-w-0 flex-col gap-1 font-medium">
        {clientFilter.label}
        <select data-testid="filter-client" name="client" className={inputClass} value={values.client}
          onChange={event => update({ ...values, client: event.target.value })}>
          <option value="">{clientFilter.all}</option>
          {values.client && !clientFilter.clients.some(c => c.id === values.client) && <option value={values.client}>{t.unavailable}</option>}
          {clientFilter.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>}
      <div className="flex flex-wrap items-center gap-3">
        <button data-testid="clear-filters" type="button" className={buttonSecondary}
          onClick={() => update({ q: "", folder: "", tag: "", status: "all", client: "" })}>{t.clear}</button>
        <span role="status" className="text-sm text-muted">{pending ? t.searching : ""}</span>
      </div>
    </form>
  );
}

function Feedback({ state, t }: { state: OrganizationState; t: DashboardMessages }) {
  return <p role="status" data-testid="organization-status" data-state={state.result ?? "idle"}
    className={`text-sm ${state.result && state.result !== "saved" ? "text-alert" : "text-muted"}`}>
    {state.result ? t[state.result] : ""}
  </p>;
}

function LabelForm({ label, kind, t }: { label?: CodeLabel; kind: LabelKind; t: DashboardMessages }) {
  const [state, action, pending] = useActionState(saveLabel.bind(null, kind, label?.id ?? null), {});
  return (
    <form action={action} data-testid={label ? `label-${label.id}` : `create-${kind}`} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm font-medium">
        {kind === "folder" ? t.folderName : t.tagName}
        <input data-testid="label-name" name="name" className={inputClass} required maxLength={LABEL_MAX_LENGTH} defaultValue={label?.name ?? ""} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button data-testid="save-label" name="intent" value="save" type="submit" disabled={pending} className={buttonSecondary}>
          {label ? t.rename : kind === "folder" ? t.createFolder : t.createTag}
        </button>
        {label && <button data-testid="delete-label" name="intent" value="delete" formNoValidate type="submit" disabled={pending}
          className={buttonSecondary}>{t.remove}</button>}
      </div>
      <Feedback state={state} t={t} />
    </form>
  );
}

export function ManageLabels({ labels, t }: { labels: CodeLabel[]; t: DashboardMessages }) {
  return (
    <details className="rounded-card border border-line bg-surface p-4">
      <summary data-testid="manage-labels" className="cursor-pointer py-2 font-semibold">{t.manage}</summary>
      <p className="my-3 text-sm text-muted">{t.deleteHint}</p>
      <div className="grid min-w-0 gap-6 sm:grid-cols-2">
        {(["folder", "tag"] as const).map((kind) => (
          <section key={kind} className="flex min-w-0 flex-col gap-4">
            <h2 className="font-semibold">{kind === "folder" ? t.folders : t.tags}</h2>
            <LabelForm kind={kind} t={t} />
            {labels.filter((label) => label.kind === kind).map((label) =>
              <div key={label.id + label.name} className="border-t border-line pt-3">
                <LabelForm label={label} kind={kind} t={t} />
              </div>)}
          </section>
        ))}
      </div>
    </details>
  );
}

function AssignLabels({ codeId, assigned, labels, t }: {
  codeId: string; assigned: CodeLabels; labels: CodeLabel[]; t: DashboardMessages;
}) {
  const [state, action, pending] = useActionState(saveOrganization.bind(null, codeId), {});
  return (
    <form action={action} data-testid="assign-labels" className="mt-3 flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium">
        {t.folderFilter}
        <select data-testid="assign-folder" name="folder" className={inputClass} defaultValue={assigned.folderId ?? ""}>
          <option value="">{t.noFolder}</option>
          {labels.filter((label) => label.kind === "folder").map((label) => <option key={label.id} value={label.id}>{label.name}</option>)}
        </select>
      </label>
      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-medium">{t.tags}</legend>
        {labels.filter((label) => label.kind === "tag").map((label) => (
          <label key={label.id} className="flex min-h-12 cursor-pointer items-center gap-3">
            <input data-testid={`assign-tag-${label.id}`} type="checkbox" name="tags" value={label.id}
              defaultChecked={assigned.tagIds.includes(label.id)} className="size-5 shrink-0 accent-evergreen" />
            <span className="min-w-0 break-all">{label.name}</span>
          </label>
        ))}
      </fieldset>
      <button data-testid="save-organization" type="submit" disabled={pending} className={buttonPrimary}>{t.save}</button>
      <Feedback state={state} t={t} />
    </form>
  );
}

export function CodeOrganization({ codeId, assigned, labels, editable, t }: {
  codeId: string; assigned: CodeLabels; labels: CodeLabel[]; editable: boolean; t: DashboardMessages;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 border-t border-line pt-3">
      <dl className="grid min-w-0 gap-1 text-sm">
        <dt className="text-muted">{t.folderFilter}</dt>
        <dd data-testid="code-folder" className="break-all">{assigned.folderName ?? t.noFolder}</dd>
        <dt className="text-muted">{t.tags}</dt>
        <dd data-testid="code-tags" className="flex flex-wrap gap-1">
          {assigned.tagNames.length ? assigned.tagNames.map((name) =>
            <span key={name} className="max-w-full break-all rounded-control bg-ground px-2 py-1">{name}</span>) : t.noTags}
        </dd>
      </dl>
      {editable && labels.length > 0 && <details>
        <summary data-testid="organize-code" className="cursor-pointer py-2 font-medium">{t.organize}</summary>
        <AssignLabels key={JSON.stringify([assigned.folderId, assigned.tagIds, labels.map((l) => l.id)])}
          codeId={codeId} assigned={assigned} labels={labels} t={t} />
      </details>}
    </div>
  );
}
