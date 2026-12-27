-- billing: online cancellation of a contract (Consumer Rights Act 2022, s. 115A; ADR 0016).
-- One row is one statement "I cancel this contract", with the moment it was sent: that moment
-- decides whether the 14 days had passed, however long the refund takes afterwards.
-- Cancelling takes back unused credits only. It never touches a code (ADR 0003).
-- Rollback: drop functions billing_start_withdrawal, billing_cancellation_parts and table cancellations, and restore
-- credit_ledger_reason_check from 20261220150100 (after deleting rows with the new reason).

create table public.cancellations (
  id uuid primary key default gen_random_uuid(),
  -- plan, pack: money back within 14 days. plan_end: the plan stops at the end of the paid period.
  -- request: sent without signing in; an admin finds the contract and acts on it.
  kind text not null check (kind in ('plan', 'pack', 'plan_end', 'request')),
  -- open: something is left to do (a refund to send, or a request to answer).
  status text not null default 'open' check (status in ('open', 'done', 'dismissed')),
  user_id uuid references auth.users (id) on delete set null,
  order_id uuid references public.orders (id) on delete restrict,
  subscription_id uuid references public.subscriptions (id) on delete restrict,
  -- The statement: who, which contract, where the confirmation goes.
  name text not null,
  email text not null,
  locale text not null default 'en',
  contract text not null check (contract in ('business', 'agency', 'pack', 'other')),
  receipt_number text,
  submitted_at timestamptz not null default now(),
  -- Per payment: what was paid, how many credits it gave and how many became codes.
  parts jsonb not null default '[]'::jsonb,
  -- Cents that Stripe has sent back. The amount we owe follows from parts and submitted_at.
  refunded integer,
  ends_at timestamptz,
  -- The request this cancellation answers.
  request_id uuid references public.cancellations (id) on delete restrict,
  handled_by uuid references auth.users (id) on delete set null,
  handled_at timestamptz,
  note text,
  email_sent_at timestamptz,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cancellations_one_contract check (
    case kind
      when 'pack' then order_id is not null and subscription_id is null
      when 'request' then order_id is null and subscription_id is null
      else subscription_id is not null and order_id is null
    end
  )
);

-- A contract is refunded for a change of mind once.
create unique index cancellations_pack_once on public.cancellations (order_id) where kind = 'pack';
create unique index cancellations_plan_once on public.cancellations (subscription_id) where kind = 'plan';
create index cancellations_user_idx on public.cancellations (user_id) where user_id is not null;
create index cancellations_open_idx on public.cancellations (submitted_at) where status = 'open';

create trigger cancellations_touch before update on public.cancellations
  for each row execute function public.touch_updated_at();

-- No policies: only the server (service role) reads and writes it.
alter table public.cancellations enable row level security;

alter table public.credit_ledger
  drop constraint credit_ledger_reason_check,
  add constraint credit_ledger_reason_check check (reason in (
    'pack_purchase', 'code_created', 'pack_refunded', 'pack_disputed', 'dispute_won',
    'subscription_included', 'subscription_refunded', 'subscription_disputed', 'contract_cancelled'
  ));

-- What was paid for one contract and how much of it became codes, oldest payment first. Null when
-- nothing is paid (any more). The confirmation page and the cancellation itself both read this.
create function public.billing_cancellation_parts(p_user uuid, p_order uuid, p_subscription uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_agg(jsonb_build_object(
    'source', p.id, 'payment', p.payment, 'paid', p.paid, 'paidAt', p.paid_at, 'period', p.period,
    'codes', p.codes, 'currency', p.currency,
    'used', (
      select count(*) from public.credit_ledger l
      where l.reason = 'code_created' and (l.order_id = p.id or l.subscription_invoice_id = p.id)
    )
  ) order by p.paid_at)
  from (
    select o.id, o.stripe_payment_intent_id as payment, o.amount_total as paid, o.paid_at, null::text as period, o.quantity as codes, o.currency
    from public.orders o
    where o.id = p_order and o.user_id = p_user and o.status = 'paid'
    union all
    select i.id, i.stripe_payment_intent_id, i.amount_paid, i.paid_at, i.period, i.codes_included, i.currency
    from public.subscription_invoices i
    where i.subscription_id = p_subscription and i.user_id = p_user and i.status = 'paid'
  ) p;
$$;

-- Records the statement, counts what was used and takes back the unused credits, all at once and
-- under the same lock as spending, so no code can be made between the count and the refund.
-- Exactly one of p_order and p_subscription. A second call for the same contract changes
-- nothing and returns the first cancellation.
create function public.billing_start_withdrawal(
  p_user uuid, p_order uuid, p_subscription uuid, p_name text, p_email text, p_locale text,
  p_contract text, p_submitted timestamptz, p_request uuid, p_admin uuid
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_parts jsonb;
begin
  if num_nonnulls(p_order, p_subscription) <> 1 then raise exception 'one contract expected'; end if;
  perform pg_advisory_xact_lock(hashtextextended('billing_credits:' || p_user::text, 0));

  select id into v_id from public.cancellations
  where (kind = 'pack' and order_id = p_order) or (kind = 'plan' and subscription_id = p_subscription);
  if found then return v_id; end if;

  v_parts := public.billing_cancellation_parts(p_user, p_order, p_subscription);
  if v_parts is null then raise exception 'nothing paid to cancel'; end if;

  insert into public.credit_ledger (user_id, order_id, subscription_invoice_id, delta, reason)
  select p_user, l.order_id, l.subscription_invoice_id, -sum(l.delta), 'contract_cancelled'
  from public.credit_ledger l
  where l.order_id = p_order
     or l.subscription_invoice_id in (select i.id from public.subscription_invoices i where i.subscription_id = p_subscription and i.user_id = p_user)
  group by l.order_id, l.subscription_invoice_id
  having sum(l.delta) > 0;

  insert into public.cancellations (
    kind, user_id, order_id, subscription_id, name, email, locale, contract, submitted_at, parts, request_id, handled_by, handled_at
  ) values (
    case when p_order is null then 'plan' else 'pack' end, p_user, p_order, p_subscription, p_name, p_email, p_locale,
    p_contract, p_submitted, v_parts, p_request, p_admin, case when p_admin is null then null else now() end
  ) returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.billing_cancellation_parts(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.billing_cancellation_parts(uuid, uuid, uuid) to service_role;
revoke all on function public.billing_start_withdrawal(uuid, uuid, uuid, text, text, text, text, timestamptz, uuid, uuid) from public, anon, authenticated;
grant execute on function public.billing_start_withdrawal(uuid, uuid, uuid, text, text, text, text, timestamptz, uuid, uuid) to service_role;
