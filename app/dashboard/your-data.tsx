import t from "@/messages/data-export/en";
import { buttonSecondary } from "../_components/site-chrome";

/** Codex rule 5: the customer can take every code and order with them, any time. */
export function YourData() {
  return (
    <section
      id="your-data"
      aria-labelledby="your-data-title"
      className="flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-surface p-7"
    >
      <h2 id="your-data-title" className="text-xl font-semibold">
        {t.title}
      </h2>
      <p className="text-muted">{t.text}</p>
      <div className="flex flex-wrap gap-3">
        <a href="/dashboard/export-data?format=csv" download className={buttonSecondary}>
          {t.csv}
        </a>
        <a href="/dashboard/export-data?format=json" download className={buttonSecondary}>
          {t.json}
        </a>
      </div>
      <p className="text-sm text-muted">{t.csvHint}</p>
    </section>
  );
}
