"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/app/_components/icon";
import { format } from "@/modules/i18n";
import { GuideRows, WriteToUs, type Guide } from "./help-rows";
import { matchesHelp } from "./search";

type Group = { id: string; title: string; icon: IconName; guides: Guide[] };
type Copy = {
  ask: string; search: string; searchExample: string; start: string; allGuides: string;
  nothing: string; write: string; writeText: string; results: string;
};

export function HelpDirectory({ copy, groups, start, supportHref }: {
  copy: Copy; groups: Group[]; start: Guide[]; supportHref: string;
}) {
  const [query, setQuery] = useState("");
  const groupList = useRef<HTMLDivElement>(null);
  const searching = query.trim().length > 0;
  const results = searching ? groups.flatMap(group => group.guides).filter(guide => matchesHelp(guide, query)) : [];

  useLayoutEffect(() => {
    const list = groupList.current;
    if (!list) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const details = Array.from(list.querySelectorAll("details"));
    const openAnchor = () => {
      const target = details.find(detail => "#" + detail.id === window.location.hash);
      if (target) target.open = true;
    };
    const syncWidth = () => {
      for (const detail of details) detail.open = desktop.matches;
      openAnchor();
    };
    if (desktop.matches) syncWidth();
    else openAnchor(); // Respect a native disclosure opened before hydration.
    // Desktop CSS shows the same content before hydration to avoid a reflow.
    list.dataset.ready = "true";
    desktop.addEventListener("change", syncWidth);
    window.addEventListener("hashchange", openAnchor);
    return () => {
      desktop.removeEventListener("change", syncWidth);
      window.removeEventListener("hashchange", openAnchor);
    };
  }, [searching]);

  return (
    <>
      <header className="mx-auto flex w-full max-w-[760px] flex-col gap-5 md:text-center">
        <h1 data-testid="help-title" className="font-display text-[40px] leading-[1.08] font-semibold tracking-[-.02em] text-balance [overflow-wrap:anywhere] md:text-[56px]">{copy.ask}</h1>
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-[18px] size-[22px] -translate-y-1/2 text-muted" />
          <input data-testid="help-search" type="search" aria-label={copy.search} placeholder={copy.searchExample}
            className="h-[60px] w-full min-w-0 rounded-2xl border-[1.5px] border-line-strong bg-white py-2 pr-4 pl-[52px] text-[17px] text-ink placeholder:text-muted"
            value={query} onChange={event => setQuery(event.target.value)}
            onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); setQuery(""); } }} />
        </div>
      </header>
      <p data-testid="help-search-status" role="status" className="sr-only">{searching ? format(copy.results, { count: results.length }) : ""}</p>
      {searching ? (
        <div className="mx-auto w-full max-w-[760px]">
          {results.length ? <GuideRows guides={results} searchResults /> : <p data-testid="help-nothing" className="text-[17px] text-muted">{copy.nothing}</p>}
        </div>
      ) : (
        <>
          <section className="md:hidden">
            <h2 className="mb-1 text-[18px] font-semibold">{copy.start}</h2>
            <GuideRows guides={start} testId="help-start-link" />
          </section>
          <section>
            <h2 className="mb-1 text-[18px] font-semibold md:sr-only">{copy.allGuides}</h2>
            <div ref={groupList} data-testid="help-groups"
              className="grid md:grid-cols-2 md:items-start md:gap-x-16 md:gap-y-[52px] [&:not([data-ready])_details:target::details-content]:[content-visibility:visible] md:[&:not([data-ready])_details::details-content]:[content-visibility:visible]">
              {groups.map(group => (
                <details key={group.id} id={group.id} data-testid="help-group"
                  className="public-details group/guide min-w-0 scroll-mt-4 border-b border-line md:border-0">
                  <summary data-testid="help-group-summary" className="flex min-h-[60px] cursor-pointer items-center gap-3 py-2 md:sr-only md:focus:not-sr-only md:group-open/guide:hidden">
                    <h2 className="flex min-w-0 flex-1 items-center gap-2.5 text-[17px] font-medium leading-snug [overflow-wrap:anywhere] md:text-[20px] md:font-semibold">
                      <Icon name={group.icon} className="size-[21px] text-evergreen" />
                      <span className="flex-1">{group.title}</span>
                      <span className="text-[15px] font-normal text-muted md:hidden">{group.guides.length}</span>
                      <Icon name="chevron-down" className="details-chevron size-[18px] text-muted md:hidden" />
                    </h2>
                  </summary>
                  <h2 className="mb-2 hidden min-h-11 min-w-0 items-center gap-2.5 py-2 text-[20px] font-semibold leading-snug [overflow-wrap:anywhere] md:flex">
                    <Icon name={group.icon} className="size-[21px] text-evergreen" />
                    <span className="min-w-0 flex-1">{group.title}</span>
                  </h2>
                  <GuideRows guides={group.guides} />
                </details>
              ))}
            </div>
          </section>
        </>
      )}
      {(!searching || results.length === 0) && (
        <div className="mx-auto w-full max-w-[760px]">
          <WriteToUs href={supportHref} write={copy.write} writeText={copy.writeText} />
        </div>
      )}
    </>
  );
}
