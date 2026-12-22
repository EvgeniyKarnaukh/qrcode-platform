-- billing: invoices paid by bank transfer (public bodies, tenders).
-- An admin issues an invoice, the customer pays it into our bank account, and the admin
-- marks it paid: only then does the account get its code credits, in the same transaction.
-- An invoice is an order with sku 'invoice', so receipts, the credit ledger, refunds and
-- the admin order list work on it unchanged. Its number comes from the same LQ-/TEST-
-- sequence as card receipts and stays the same after payment: one sale, one VAT document.
-- Rollback: drop the five functions, the two credit note sequences, table public.bank_invoices and orders.buyer_reference.

-- The customer's own reference (purchase order number), printed on the invoice and the receipt.
alter table public.orders add column buyer_reference text;

create table public.bank_invoices (
  order_id uuid primary key references public.orders (id) on delete restrict,
  due_on date not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  -- Who said the money arrived, when they said it, and what they saw on the bank statement.
  marked_paid_by uuid references auth.users (id) on delete set null,
  marked_paid_at timestamptz,
  received_on date,
  bank_reference text,
  canceled_by uuid references auth.users (id) on delete set null,
  canceled_at timestamptz,
  cancel_note text,
  -- The money went back by bank transfer, or the invoice was marked paid by mistake.
  refunded_by uuid references auth.users (id) on delete set null,
  refunded_at timestamptz,
  refund_note text,
  -- An issued VAT invoice is taken back with a credit note, for a cancellation or a full refund.
  credit_note_number text unique,
  constraint bank_invoices_paid_has_proof check (
    marked_paid_at is null or (received_on is not null and bank_reference is not null)
  ),
  constraint bank_invoices_one_outcome check (marked_paid_at is null or canceled_at is null),
  constraint bank_invoices_credit_note check ((credit_note_number is null) = (canceled_at is null and refunded_at is null))
);

-- No policies: only the server (service role) reads it.
alter table public.bank_invoices enable row level security;

-- Credit notes have their own series, CN-/TEST-CN-, so invoice numbers stay in one line.
create sequence public.billing_credit_note_live_seq;
create sequence public.billing_credit_note_test_seq;
revoke all on sequence public.billing_credit_note_live_seq, public.billing_credit_note_test_seq from public, anon, authenticated;

create function public.billing_next_credit_note_number(p_livemode boolean) returns text
language sql volatile security definer set search_path = '' as $$
  select case when p_livemode then 'CN-' else 'TEST-CN-' end
    || to_char(now() at time zone 'Europe/Dublin', 'YYYY') || '-'
    || lpad((case when p_livemode then nextval('public.billing_credit_note_live_seq')
                  else nextval('public.billing_credit_note_test_seq') end)::text, 6, '0');
$$;

-- Issues an invoice. p_id comes from the form, so sending the same form twice makes one
-- invoice: the second call changes nothing and returns false.
create function public.billing_create_invoice(
  p_id uuid, p_admin uuid, p_email text, p_name text, p_address jsonb, p_country text,
  p_tax_id text, p_reference text, p_codes integer, p_total integer, p_due date, p_livemode boolean
) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_total <= 0 then raise exception 'invoice total must be positive'; end if;

  insert into public.orders (
    id, sku, quantity, status, email, amount_total, amount_subtotal, amount_discount, currency, livemode,
    buyer_name, buyer_address, buyer_country, buyer_tax_id, buyer_reference
  ) values (
    p_id, 'invoice', p_codes, 'open', p_email, p_total, p_total, 0, 'eur', p_livemode,
    p_name, p_address, p_country, p_tax_id, p_reference
  ) on conflict (id) do nothing;
  if not found then return false; end if;

  -- Same format and sequences as billing_issue_receipt, which keeps a number that is already set.
  update public.orders set
    receipt_issued_at = now(),
    receipt_number = case when p_livemode then 'LQ-' else 'TEST-' end
      || to_char(now() at time zone 'Europe/Dublin', 'YYYY') || '-'
      || lpad((case when p_livemode then nextval('public.billing_receipt_live_seq')
                    else nextval('public.billing_receipt_test_seq') end)::text, 6, '0')
  where id = p_id;

  insert into public.bank_invoices (order_id, due_on, created_by) values (p_id, p_due, p_admin);
  return true;
end;
$$;

-- The money arrived: marks the invoice paid and adds its credits, both or neither.
-- The row lock makes a second click wait and then see 'already-paid'; the unique index
-- credit_ledger_purchase_once would also refuse a second credit.
create function public.billing_mark_invoice_paid(
  p_order uuid, p_admin uuid, p_user uuid, p_received_on date, p_bank_reference text
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order and sku = 'invoice' for update;
  if not found then return 'not-found'; end if;
  if v_order.paid_at is not null then return 'already-paid'; end if;
  if v_order.status <> 'open' then return 'canceled'; end if;

  update public.orders set status = 'paid', paid_at = now(), user_id = p_user where id = p_order;
  update public.bank_invoices set
    marked_paid_by = p_admin, marked_paid_at = now(),
    received_on = p_received_on, bank_reference = p_bank_reference
  where order_id = p_order;
  insert into public.credit_ledger (user_id, order_id, delta, reason)
  values (p_user, p_order, v_order.quantity, 'pack_purchase');
  return 'paid';
end;
$$;

-- Cancels an unpaid invoice and issues its credit note. The invoice number stays used.
create function public.billing_cancel_invoice(p_order uuid, p_admin uuid, p_note text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_livemode boolean;
begin
  update public.orders set status = 'expired' where id = p_order and sku = 'invoice' and status = 'open'
  returning livemode into v_livemode;
  if not found then return false; end if;
  update public.bank_invoices set canceled_by = p_admin, canceled_at = now(), cancel_note = p_note,
    credit_note_number = public.billing_next_credit_note_number(v_livemode)
  where order_id = p_order;
  return true;
end;
$$;

-- A full refund, with the same rule as a card refund of a pack: the unused credits go away,
-- and the credit note is issued.
-- The caller then stops the codes made from this invoice through modules/codes (ADR 0003).
create function public.billing_refund_invoice(p_order uuid, p_admin uuid, p_note text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_livemode boolean;
begin
  update public.orders set status = 'refunded' where id = p_order and sku = 'invoice' and status = 'paid'
  returning livemode into v_livemode;
  if not found then return false; end if;
  perform public.billing_revoke_pack_credits(p_order, 'pack_refunded');
  update public.bank_invoices set refunded_by = p_admin, refunded_at = now(), refund_note = p_note,
    credit_note_number = public.billing_next_credit_note_number(v_livemode)
  where order_id = p_order;
  return true;
end;
$$;

revoke all on function public.billing_next_credit_note_number(boolean) from public, anon, authenticated;
revoke all on function public.billing_create_invoice(uuid, uuid, text, text, jsonb, text, text, text, integer, integer, date, boolean) from public, anon, authenticated;
revoke all on function public.billing_mark_invoice_paid(uuid, uuid, uuid, date, text) from public, anon, authenticated;
revoke all on function public.billing_cancel_invoice(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.billing_refund_invoice(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.billing_create_invoice(uuid, uuid, text, text, jsonb, text, text, text, integer, integer, date, boolean) to service_role;
grant execute on function public.billing_mark_invoice_paid(uuid, uuid, uuid, date, text) to service_role;
grant execute on function public.billing_cancel_invoice(uuid, uuid, text) to service_role;
grant execute on function public.billing_refund_invoice(uuid, uuid, text) to service_role;
