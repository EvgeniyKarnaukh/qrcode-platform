-- billing: subscriptions Business and Agency (Stripe Billing).
-- A subscription unlocks tools only. Ending it never touches a code (ADR 0003):
-- nothing in this file, and no code path that reads it, changes public.codes.
-- Every paid period adds the plan's included codes to the account as credits in
-- credit_ledger; they never expire and stay after cancelling, like pack credits.
-- Rollback: restore the three credit functions from 20261129200100, drop the new
-- ledger column and constraints, drop tables subscription_invoices and subscriptions.

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  stripe_subscription_id text not null unique,
  stripe_customer_id text not null,
  plan text not null check (plan in ('business', 'agency')),
  period text not null check (period in ('monthly', 'yearly')),
  -- Stripe's own status: active, trialing, past_due, incomplete, incomplete_expired, canceled, unpaid, paused.
  status text not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  ended_at timestamptz,
  currency text,
  livemode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_idx on public.subscriptions (user_id) where user_id is not null;
create index subscriptions_customer_idx on public.subscriptions (stripe_customer_id);

create trigger subscriptions_touch before update on public.subscriptions
  for each row execute function public.touch_updated_at();

alter table public.subscriptions enable row level security;

create policy "subscribers read their subscriptions" on public.subscriptions
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- One row per paid subscription invoice: how many codes it added, and the payment
-- it came from, so a refund or chargeback of that invoice knows what to take back.
create table public.subscription_invoices (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions (id) on delete restrict,
  user_id uuid references auth.users (id) on delete set null,
  stripe_invoice_id text not null unique,
  stripe_payment_intent_id text unique,
  plan text not null check (plan in ('business', 'agency')),
  period text not null check (period in ('monthly', 'yearly')),
  status text not null default 'paid' check (status in ('paid', 'refunded', 'disputed')),
  amount_paid integer not null default 0,
  currency text,
  codes_included integer not null default 0 check (codes_included >= 0),
  livemode boolean not null default false,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscription_invoices_user_idx on public.subscription_invoices (user_id) where user_id is not null;

create trigger subscription_invoices_touch before update on public.subscription_invoices
  for each row execute function public.touch_updated_at();

alter table public.subscription_invoices enable row level security;

create policy "subscribers read their invoices" on public.subscription_invoices
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Credits now come from a pack order or from a subscription invoice: exactly one of them.
alter table public.credit_ledger
  alter column order_id drop not null,
  add column subscription_invoice_id uuid references public.subscription_invoices (id) on delete restrict,
  add constraint credit_ledger_one_source check (num_nonnulls(order_id, subscription_invoice_id) = 1),
  drop constraint credit_ledger_reason_check,
  add constraint credit_ledger_reason_check check (reason in (
    'pack_purchase', 'code_created', 'pack_refunded', 'pack_disputed', 'dispute_won',
    'subscription_included', 'subscription_refunded', 'subscription_disputed'
  ));

-- An invoice adds its codes once, however often Stripe sends invoice.paid.
create unique index credit_ledger_invoice_once on public.credit_ledger (subscription_invoice_id)
  where reason = 'subscription_included';
create index credit_ledger_invoice_idx on public.credit_ledger (subscription_invoice_id)
  where subscription_invoice_id is not null;

-- Same rules as before (one credit per code, oldest source first, all or nothing),
-- now taking credits from packs and from subscription invoices alike.
create or replace function public.billing_spend_credits(p_user uuid, p_code_ids uuid[]) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_need integer := coalesce(array_length(p_code_ids, 1), 0);
  v_taken integer := 0;
  v_source record;
  v_take integer;
begin
  if v_need = 0 then return true; end if;
  perform pg_advisory_xact_lock(hashtextextended('billing_credits:' || p_user::text, 0));

  if (select coalesce(sum(delta), 0) from public.credit_ledger where user_id = p_user) < v_need then
    return false;
  end if;

  for v_source in
    select order_id, subscription_invoice_id, sum(delta)::integer as remaining
    from public.credit_ledger
    where user_id = p_user
    group by order_id, subscription_invoice_id
    having sum(delta) > 0
    order by min(created_at), order_id nulls last, subscription_invoice_id
  loop
    exit when v_taken >= v_need;
    v_take := least(v_source.remaining, v_need - v_taken);
    insert into public.credit_ledger (user_id, order_id, subscription_invoice_id, code_id, delta, reason)
    select p_user, v_source.order_id, v_source.subscription_invoice_id, p_code_ids[i], -1, 'code_created'
    from generate_series(v_taken + 1, v_taken + v_take) as i;
    v_taken := v_taken + v_take;
  end loop;

  if v_taken < v_need then
    raise exception 'credit ledger is inconsistent for %', p_user;
  end if;
  return true;
end;
$$;

-- Removes what is left of a subscription invoice's codes after a full refund or a
-- chargeback. Returns the number of credits removed; dispute_won adds exactly that back.
create function public.billing_revoke_invoice_credits(p_invoice uuid, p_reason text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
  v_left integer;
begin
  if p_reason not in ('subscription_refunded', 'subscription_disputed') then
    raise exception 'bad reason %', p_reason;
  end if;
  select user_id into v_user from public.credit_ledger
  where subscription_invoice_id = p_invoice and reason = 'subscription_included';
  if not found then return 0; end if;
  perform pg_advisory_xact_lock(hashtextextended('billing_credits:' || coalesce(v_user::text, ''), 0));
  select coalesce(sum(delta), 0)::integer into v_left from public.credit_ledger where subscription_invoice_id = p_invoice;
  if v_left <= 0 then return 0; end if;
  insert into public.credit_ledger (user_id, subscription_invoice_id, delta, reason)
  values (v_user, p_invoice, -v_left, p_reason);
  return v_left;
end;
$$;

revoke all on function public.billing_spend_credits(uuid, uuid[]) from public, anon, authenticated;
revoke all on function public.billing_revoke_invoice_credits(uuid, text) from public, anon, authenticated;
grant execute on function public.billing_spend_credits(uuid, uuid[]) to service_role;
grant execute on function public.billing_revoke_invoice_credits(uuid, text) to service_role;
