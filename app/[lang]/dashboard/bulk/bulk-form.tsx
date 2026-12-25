"use client";
import { Icon } from "@/app/_components/icon";
import { CompactRow } from "../compact-row";

import { useActionState, useState } from "react";
import { format, plural, type Locale } from "@/modules/i18n";
import type { PacksMessages } from "@/messages/packs";
import { createBulk, type BulkState } from "./actions";
import { buttonPrimary, quietLinkClass } from "@/app/_components/chrome-classes";

export function BulkForm({
  balance,
  locale,
  t,
  notAllowed,
}: {
  balance: number;
  locale: Locale;
  t: PacksMessages["bulk"]["form"];
  notAllowed: string;
}) {
  const [state, action, pending] = useActionState<BulkState, FormData>(createBulk, {});
  const [count, setCount] = useState(0);
  const [fileName, setFileName] = useState("");

  const error = errorText(state, t, locale, notAllowed);
  return (
    <form data-testid="bulk-create-form" action={action} className="flex min-w-0 flex-col gap-3.5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <div className="flex flex-col gap-2">
        <label htmlFor="list" className="text-sm font-medium">
          {t.listLabel}
        </label>
        <textarea
          id="list"
          name="list"
          rows={8}
          defaultValue={state.text}
          onChange={(e) => setCount(e.target.value.split(/\r?\n/).filter((l) => l.trim()).length)}
          placeholder={t.placeholder}
          aria-describedby="list-help"
          className="w-full rounded-control border border-line-strong bg-surface px-4 py-3 font-mono text-[15px] text-ink placeholder:text-muted"
        />
        <span id="list-help" className="text-sm text-muted">{count > 0 && !fileName ? plural(locale, count, t.lines) : null}</span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="file" className="text-sm font-medium">
          {t.fileLabel}
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          className="min-w-0 max-w-full text-[15px] file:mr-2 file:min-h-12 file:cursor-pointer file:rounded-control file:border file:border-line-strong file:bg-surface file:px-3 file:font-medium file:text-ink"
        />
        <span className="text-sm text-muted">{fileName ? format(t.fileChosen, { file: fileName }) : null}</span>
      </div>

      <CompactRow icon="folder" title={t.formatHelp} testId="bulk-format-toggle">
        <p className="text-sm text-muted">{t.listHelp}</p>
        <p className="text-sm text-muted">{t.fileHelp}</p>
        <a className={quietLinkClass} href="data:text/csv;charset=utf-8,name%2Curl%0D%0ATable%201%2Chttps%3A%2F%2Fexample.com%2Fmenu%0D%0ATable%202%2Chttps%3A%2F%2Fexample.com%2Ftable-2%0D%0A" download="example.csv"><Icon name="download" />{t.exampleCsv}</a>
      </CompactRow>

      {error ? (
        <div role="alert" className="flex flex-col gap-2 rounded-control bg-alert-soft px-4 py-3 text-ink">
          <p className="font-medium">{error}</p>
          {state.problems?.length ? (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-[15px]">
              {state.problems.map((p) => (
                <li key={`${p.line}-${p.value}`}>
                  {format(p.value ? t.rowProblem : t.rowProblemEmpty, {
                    line: p.line,
                    value: p.value.slice(0, 80),
                    problem: t.destination[p.issue],
                  })}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <button type="submit" disabled={pending || balance === 0} className={`${buttonPrimary} gap-2`}>
        <Icon name="plus" />{pending ? t.making : t.submit}
      </button>
      <p className="text-sm text-muted">{t.note}</p>
    </form>
  );
}

function errorText(state: BulkState, t: PacksMessages["bulk"]["form"], locale: Locale, notAllowed: string): string | null {
  switch (state.error) {
    case "not-allowed":
      return notAllowed;
    case undefined:
      return null;
    case "not-enough-credits":
      return format(t.errors["not-enough-credits"], { needed: state.needed ?? 0, balance: state.balance ?? 0 });
    case "invalid-rows":
      return plural(locale, state.problemCount ?? 0, t.errors["invalid-rows"]);
    default:
      return t.errors[state.error];
  }
}
