import { site } from "@/app/_lib/site";
import type { BulkReportMessages } from "@/messages/bulk-report";
import type { ReportWriter } from "@/modules/bulk/server";
import { format, formatDate, formatNumber, type Locale } from "@/modules/i18n";

/** Longest project or customer name printed on the report. */
export const REPORT_NAME_MAX = 120;

/** Fills the PDF report's texts (messages/bulk-report) in the reader's language. */
export function reportWriter(t: BulkReportMessages["report"], locale: Locale, names: { project: string; customer: string }): ReportWriter {
  return ({ total, working, madeAt, shortLinkHost }) => {
    const today = formatDate(locale, new Date());
    const facts = [
      { label: t.project, value: names.project },
      { label: t.customer, value: names.customer },
      { label: t.codes, value: formatNumber(locale, total) },
      { label: format(t.working, { date: today }), value: formatNumber(locale, working) },
      { label: t.made, value: formatDate(locale, madeAt) },
      { label: t.shortLinks, value: shortLinkHost },
      { label: t.damage, value: t.damageValue },
      { label: t.files, value: t.filesValue },
      {
        label: t.service,
        value: format(t.serviceValue, {
          brand: site.brandName,
          company: site.legal.name,
          cro: site.legal.croNumber,
          vat: site.legal.vatNumber,
        }),
      },
    ];
    return {
      brand: site.brandName,
      title: t.title,
      facts: facts.filter((fact) => fact.value !== ""),
      promiseTitle: t.promiseTitle,
      promise: [...t.promise],
      listTitle: t.listTitle,
      stopped: t.stopped,
      missingCharacters: t.missingCharacters,
      page: (page, pages) => format(t.page, { page: formatNumber(locale, page), total: formatNumber(locale, pages) }),
    };
  };
}

export const reportName = (value: string | null) => (value ?? "").replace(/\s+/g, " ").trim().slice(0, REPORT_NAME_MAX);
