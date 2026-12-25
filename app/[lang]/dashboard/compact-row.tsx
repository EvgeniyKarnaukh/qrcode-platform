import type { ReactNode } from "react";
import { Icon, type IconName } from "@/app/_components/icon";

/** Turns only the chevron of the row that is open, not the chevrons of closed rows inside it. */
export const rowChevronClass = "text-muted [details[open]>summary_&]:rotate-180";

export const rowClass = "flex min-h-[50px] w-full min-w-0 items-center gap-3 px-4 py-2 text-start font-medium";
export const summaryClass = `${rowClass} min-h-[52px]! cursor-pointer list-none [&::-webkit-details-marker]:hidden`;

export function RowTitle({ icon, title, value, chevron = true }: {
  icon?: IconName; title: string; value?: ReactNode; chevron?: boolean;
}) {
  return <>
    {icon && <Icon name={icon} />}
    <span className="min-w-0 break-words">{title}</span>
    {value != null && <span className="ms-auto min-w-0 break-words text-end text-sm font-normal text-muted">{value}</span>}
    {chevron && <Icon name="chevron-down" className={`${value == null ? "ms-auto" : ""} ${rowChevronClass}`} />}
  </>;
}

export function CompactRow({ icon, title, value, testId, children }: {
  icon?: IconName; title: string; value?: ReactNode; testId?: string; children: ReactNode;
}) {
  return <details className="group/row border-t border-line">
    <summary data-testid={testId} className={summaryClass}><RowTitle icon={icon} title={title} value={value} /></summary>
    <div className="flex min-w-0 flex-col gap-3 px-4 pb-4 pt-1">{children}</div>
  </details>;
}
