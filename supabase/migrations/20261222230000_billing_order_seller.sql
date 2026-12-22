-- billing: who sold an order (ADR 0013). With Stripe Managed Payments the seller is Link, a Stripe
-- service, which sends its own receipt and tax invoice. Such an order must never get one of our
-- VAT receipt numbers, or the same sale would be invoiced twice.

alter table public.orders
  add column seller text not null default 'axion' check (seller in ('axion', 'link')),
  add column stripe_invoice_id text;

alter table public.orders
  add constraint orders_link_has_no_own_receipt check (seller = 'axion' or receipt_number is null);

-- Unchanged, except that an order sold by Link returns null and uses no number.
create or replace function public.billing_issue_receipt(p_order uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_number text;
begin
  select * into v_order from public.orders where id = p_order for update;
  if not found or v_order.paid_at is null or v_order.seller <> 'axion' then
    return null;
  end if;
  if v_order.receipt_number is not null then
    return v_order.receipt_number;
  end if;
  if v_order.livemode then
    v_number := 'LQ-' || to_char(v_order.paid_at at time zone 'Europe/Dublin', 'YYYY') || '-'
      || lpad(nextval('public.billing_receipt_live_seq')::text, 6, '0');
  else
    v_number := 'TEST-' || to_char(v_order.paid_at at time zone 'Europe/Dublin', 'YYYY') || '-'
      || lpad(nextval('public.billing_receipt_test_seq')::text, 6, '0');
  end if;
  update public.orders set receipt_number = v_number, receipt_issued_at = now() where id = p_order;
  return v_number;
end;
$$;
