import { Icon } from "@/app/_components/icon";
import { quietLinkClass } from "@/app/_components/chrome-classes";
import { seoMetadata } from "@/app/_lib/seo";
import Link from "next/link";
import { INVOICE_SKU } from "@/modules/billing";
import { listOrdersForAdmin, type AdminOrder } from "@/modules/billing/server";
import { format, formatPrice } from "@/modules/i18n";
import { AdminPage, fieldClass, formatWhen, Pager, pageNumber, searchValue, tableClass, tableScrollClass } from "../_lib/frame";

export function generateMetadata() {
  return seoMetadata("/admin/orders");
}

const STATUSES: AdminOrder["status"][] = ["paid", "open", "refunded", "disputed", "expired"];
const PER_PAGE = 50;

export default function AdminOrdersPage({ searchParams }: PageProps<"/[lang]/admin/orders">) {
  return (
    <AdminPage section="orders">
      {async ({ t }) => {
        const sp = await searchParams;
        const search = searchValue(sp.q);
        const status = STATUSES.find((s) => s === sp.status) ?? "all";
        const page = pageNumber(sp.page);
        const { orders, total } = await listOrdersForAdmin({ search, status, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
        const o = t.orders;
        const qs = (p: number) =>
          `/admin/orders?${new URLSearchParams({ ...(search && { q: search }), ...(status !== "all" && { status }), page: String(p) })}`;
        return (
          <>
            <h1 className="font-display text-3xl font-semibold">{o.title}</h1>
            <form className="flex flex-wrap gap-2" action="/admin/orders">
              <input name="q" defaultValue={search} placeholder={o.searchPlaceholder} aria-label={o.searchPlaceholder} className={`${fieldClass} min-w-0 flex-[1_1_14rem]`} />
              <select name="status" defaultValue={status} aria-label={o.allStatuses} className={fieldClass}>
                <option value="all">{o.allStatuses}</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {o.statuses[s]}
                  </option>
                ))}
              </select>
              <button type="submit" className={quietLinkClass}>
                <Icon name="search" />{t.codes.search}
              </button>
            </form>
            <p className="text-sm text-muted">{format(o.total, { count: total })}</p>
            {orders.length === 0 ? (
              <p className="text-muted">{o.empty}</p>
            ) : (
              <div className={tableScrollClass} role="region" aria-label={o.title} tabIndex={0} data-testid="admin-table">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>{o.when}</th>
                      <th>{o.buyer}</th>
                      <th>{o.product}</th>
                      <th>{o.amount}</th>
                      <th>{o.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} data-testid={`admin-row-${order.id}`}>
                        <td className="whitespace-nowrap">{formatWhen(order.createdAt)}</td>
                        <td className="whitespace-nowrap" data-testid="admin-email">{order.email ?? "—"}</td>
                        <td className="whitespace-nowrap" data-testid="admin-link-cell">
                          {order.codeId ? (
                            <Link href={`/admin/codes/${order.codeId}`} className={`${quietLinkClass} relative min-h-0! whitespace-nowrap align-middle after:absolute after:-inset-y-2.5 after:inset-x-0`} data-testid="admin-link">{order.sku}<Icon name="chevron-right" /></Link>
                          ) : order.sku === INVOICE_SKU ? (
                            <Link href={`/admin/invoices/${order.id}`} className={`${quietLinkClass} relative min-h-0! whitespace-nowrap align-middle after:absolute after:-inset-y-2.5 after:inset-x-0`} data-testid="admin-link">{order.sku}<Icon name="chevron-right" /></Link>
                          ) : (
                            order.sku
                          )} ×{order.quantity}
                        </td>
                        <td className="whitespace-nowrap">
                          {order.amountTotal != null ? formatPrice("en", order.amountTotal, (order.currency ?? "eur").toUpperCase()) : "—"}
                        </td>
                        <td className="whitespace-nowrap" data-testid="admin-order-status">
                          {o.statuses[order.status]} <span className="text-sm text-muted">· {order.livemode ? o.live : o.test}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={t.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
