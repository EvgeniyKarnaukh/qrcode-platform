/**
 * "Do not ask me for a review", next to a payment button (ADR 0017). Never ticked for the buyer and never
 * required. The hidden field records that the question was shown: without it nobody is asked.
 */
export function ReviewChoice({ label }: { label: string | null }) {
  if (!label) return null;
  return (
    <label className="flex cursor-pointer items-start gap-3 px-4 py-1 text-[15px] leading-[1.45] text-muted">
      <input type="hidden" name="reviewShown" value="1" />
      <input type="checkbox" name="noReview" data-testid="no-review" className="mt-px size-6 flex-none accent-evergreen" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
    </label>
  );
}
