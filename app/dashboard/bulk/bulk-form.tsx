"use client";

import { useActionState, useState } from "react";
import { createBulk, type BulkState } from "./actions";
import { buttonPrimary } from "../../_components/site-chrome";

export function BulkForm({ balance }: { balance: number }) {
  const [state, action, pending] = useActionState<BulkState, FormData>(createBulk, {});
  const [count, setCount] = useState(0);
  const [fileName, setFileName] = useState("");

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="list" className="text-sm font-medium">
          Links, one per line
        </label>
        <textarea
          id="list"
          name="list"
          rows={8}
          defaultValue={state.text}
          onChange={(e) => setCount(e.target.value.split(/\r?\n/).filter((l) => l.trim()).length)}
          placeholder={"https://yourcafe.com/menu\nTable 2, https://yourcafe.com/table-2"}
          aria-describedby="list-help"
          className="w-full rounded-control border border-line-strong bg-surface px-4 py-3 font-mono text-[15px] text-ink placeholder:text-muted"
        />
        <span id="list-help" className="text-sm text-muted">
          Add a name before the link with a comma or a tab, or paste two columns from a spreadsheet.
          {count > 0 && !fileName ? ` ${count} ${count === 1 ? "line" : "lines"}.` : null}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="file" className="text-sm font-medium">
          Or upload a CSV file
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          className="text-[15px] file:mr-4 file:min-h-12 file:cursor-pointer file:rounded-control file:border file:border-line-strong file:bg-surface file:px-5 file:font-medium file:text-ink"
        />
        <span className="text-sm text-muted">
          {fileName
            ? `${fileName} is used instead of the list above.`
            : "A column named url or link, and an optional name column. Excel and Google Sheets exports work. Up to 500 rows."}
        </span>
      </div>

      {state.error ? (
        <div role="alert" className="flex flex-col gap-2 rounded-control bg-alert-soft px-4 py-3 text-ink">
          <p className="font-medium">{state.error}</p>
          {state.problems?.length ? (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-[15px]">
              {state.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <button type="submit" disabled={pending || balance === 0} className={buttonPrimary}>
        {pending ? "Making your codes…" : "Make codes"}
      </button>
      <p className="text-sm text-muted">
        One credit per code. If any row has a problem, nothing is made and no credit is taken.
      </p>
    </form>
  );
}
