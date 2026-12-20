-- billing: receipts (VAT invoices) and the purchase confirmation email.
-- Every paid order gets one receipt number, issued once, from a gap-free-as-possible
-- sequence per mode: live orders use LQ-<year>-000001, test orders TEST-<year>-000001,
-- so test purchases never consume live invoice numbers.

alter table public.orders
  add column buyer_name text,
  add column buyer_address jsonb,
  add column buyer_country text,
  add column buyer_tax_id text,
  add column amount_subtotal integer,
  add column amount_discount integer,
  add column locale text not null default 'en',
  add column receipt_number text unique,
  add column receipt_issued_at timestamptz,
  add column purchase_email_claimed_at timestamptz,
  add column purchase_email_sent_at timestamptz;

create sequence public.billing_receipt_live_seq;
create sequence public.billing_receipt_test_seq;

-- Issues the receipt number of a paid order, once. Returns the number (new or existing),
-- or null when the order is not paid. nextval runs only for the row that gets a number.
create function public.billing_issue_receipt(p_order uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_number text;
begin
  select * into v_order from public.orders where id = p_order for update;
  if not found or v_order.paid_at is null then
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

-- Lets exactly one caller (webhook or success page) send the purchase email.
-- A claim older than 10 minutes counts as failed and may be taken again.
create function public.billing_claim_purchase_email(p_order uuid) returns boolean
language sql security definer set search_path = '' as $$
  with claimed as (
    update public.orders
       set purchase_email_claimed_at = now()
     where id = p_order
       and paid_at is not null
       and purchase_email_sent_at is null
       and (purchase_email_claimed_at is null or purchase_email_claimed_at < now() - interval '10 minutes')
    returning 1
  )
  select exists (select 1 from claimed);
$$;

revoke all on function public.billing_issue_receipt(uuid) from public, anon, authenticated;
revoke all on function public.billing_claim_purchase_email(uuid) from public, anon, authenticated;
grant execute on function public.billing_issue_receipt(uuid) to service_role;
grant execute on function public.billing_claim_purchase_email(uuid) to service_role;
revoke all on sequence public.billing_receipt_live_seq, public.billing_receipt_test_seq from public, anon, authenticated;
