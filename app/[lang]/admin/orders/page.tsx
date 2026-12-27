import { accountHeading } from "@/app/_components/chrome-classes";
import { AdminList, Search, Filters } from "../_lib/list";
import { seoMetadata } from "@/app/_lib/seo";
import { INVOICE_SKU, SKUS } from "@/modules/billing";
import { listOrdersForAdmin, type AdminOrder } from "@/modules/billing/server";
import { plural, formatPrice } from "@/modules/i18n";
import { AdminPage, formatWhen, Pager, pageNumber, searchValue } from "../_lib/frame";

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
            <h1 className={accountHeading}>{o.title}</h1>
            <Search path="/admin/orders" q={search} placeholder={o.searchPlaceholder} find={t.panel.find} hidden={status !== "all" ? { status } : {}} />
            <Filters label={o.status} items={["all", ...STATUSES].map(s => ({ label: s === "all" ? t.panel.all : o.statuses[s as AdminOrder["status"]], current: s === status, href: "/admin/orders?" + new URLSearchParams({ ...(search && { q: search }), ...(s !== "all" && { status: s }) }) }))} />
            <p className="text-[15px] text-muted">{plural("en", total, t.panel.ordersCount)}</p>
            {orders.length ? <AdminList close={t.panel.close} rows={orders.map(order => {
              const amount = order.amountTotal != null ? formatPrice("en", order.amountTotal, (order.currency ?? "eur").toUpperCase()) : "—";
              return { id: order.id, first: order.codeId || Object.hasOwn(SKUS, order.sku) || order.sku === INVOICE_SKU ? plural("en", order.quantity, t.panel.codesCount) : order.sku,
                second: [order.email ?? "—", formatWhen(order.createdAt), !order.livemode ? o.test : ""].filter(Boolean).join(" · "), right: order.status === "paid" ? amount : o.statuses[order.status],
                rightTest: "admin-order-status", tone: order.status === "paid" ? "text-evergreen" : order.status === "refunded" || order.status === "disputed" ? "text-alert" : "text-muted",
                facts: [{ label: o.buyer, value: order.email ?? "—", testId: "admin-email" }, { label: o.when, value: formatWhen(order.createdAt) }, { label: o.product, value: `${order.sku} ×${order.quantity}` }, { label: o.amount, value: amount }, { label: o.status, value: `${o.statuses[order.status]} · ${order.livemode ? o.live : o.test}`, testId: "admin-order-status" }],
                action: order.codeId ? { href: `/admin/codes/${order.codeId}`, label: t.panel.openCode } : order.sku === INVOICE_SKU ? { href: `/admin/invoices/${order.id}`, label: t.panel.openInvoice } : undefined };
            })} /> : <p className="text-muted">{o.empty}</p>}
            <Pager page={page} total={total} perPage={PER_PAGE} baseHref={qs} t={t.codes} />
          </>
        );
      }}
    </AdminPage>
  );
}
