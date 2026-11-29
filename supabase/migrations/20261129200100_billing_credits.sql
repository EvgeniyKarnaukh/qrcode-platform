-- billing: code credits from packs (10 codes €199, 50 codes €690).
-- An append-only ledger: a pack purchase adds credits, each code made from credits
-- takes one, and every row belongs to the pack order it came from. That is how a
-- refund of a pack knows which codes it paid for (ADR 0003: only those stop).
-- Rollback: drop the three functions, then drop table public.credit_ledger.

create table public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  order_id uuid not null references public.orders (id) on delete restrict,
  code_id uuid references public.codes (id) on delete restrict,
  delta integer not null check (delta <> 0),
  reason text not null check (reason in ('pack_purchase', 'code_created', 'pack_refunded', 'pack_disputed', 'dispute_won')),
  created_at timestamptz not null default now()
);

-- A pack is credited once, however often the webhook and the success page run.
create unique index credit_ledger_purchase_once on public.credit_ledger (order_id) where reason = 'pack_purchase';
-- A code takes one credit, never two.
create unique index credit_ledger_code_once on public.credit_ledger (code_id) where code_id is not null;
create index credit_ledger_user_idx on public.credit_ledger (user_id) where user_id is not null;
create index credit_ledger_order_idx on public.credit_ledger (order_id);

alter table public.credit_ledger enable row level security;

create policy "owners read their credits" on public.credit_ledger
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Credits left on an account.
create function public.billing_credit_balance(p_user uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(delta), 0)::integer from public.credit_ledger where user_id = p_user;
$$;

-- Takes one credit per code, oldest pack first, all or nothing.
-- Returns false (and changes nothing) when the account has too few credits.
create function public.billing_spend_credits(p_user uuid, p_code_ids uuid[]) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_need integer := coalesce(array_length(p_code_ids, 1), 0);
  v_taken integer := 0;
  v_pack record;
  v_take integer;
begin
  if v_need = 0 then return true; end if;
  -- One spender per account at a time, so two tabs cannot spend the same credit.
  perform pg_advisory_xact_lock(hashtextextended('billing_credits:' || p_user::text, 0));

  if (select coalesce(sum(delta), 0) from public.credit_ledger where user_id = p_user) < v_need then
    return false;
  end if;

  for v_pack in
    select order_id, sum(delta)::integer as remaining
    from public.credit_ledger
    where user_id = p_user
    group by order_id
    having sum(delta) > 0
    order by min(created_at), order_id
  loop
    exit when v_taken >= v_need;
    v_take := least(v_pack.remaining, v_need - v_taken);
    insert into public.credit_ledger (user_id, order_id, code_id, delta, reason)
    select p_user, v_pack.order_id, p_code_ids[i], -1, 'code_created'
    from generate_series(v_taken + 1, v_taken + v_take) as i;
    v_taken := v_taken + v_take;
  end loop;

  if v_taken < v_need then
    raise exception 'credit ledger is inconsistent for %', p_user;
  end if;
  return true;
end;
$$;

-- Removes what is left of a pack after a full refund or a chargeback.
-- Returns the number of credits removed; dispute_won adds exactly that back.
create function public.billing_revoke_pack_credits(p_order uuid, p_reason text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
  v_left integer;
begin
  if p_reason not in ('pack_refunded', 'pack_disputed') then
    raise exception 'bad reason %', p_reason;
  end if;
  select user_id into v_user from public.credit_ledger where order_id = p_order and reason = 'pack_purchase';
  if not found then return 0; end if;
  perform pg_advisory_xact_lock(hashtextextended('billing_credits:' || coalesce(v_user::text, ''), 0));
  select coalesce(sum(delta), 0)::integer into v_left from public.credit_ledger where order_id = p_order;
  if v_left <= 0 then return 0; end if;
  insert into public.credit_ledger (user_id, order_id, delta, reason) values (v_user, p_order, -v_left, p_reason);
  return v_left;
end;
$$;

revoke all on function public.billing_credit_balance(uuid) from public, anon, authenticated;
revoke all on function public.billing_spend_credits(uuid, uuid[]) from public, anon, authenticated;
revoke all on function public.billing_revoke_pack_credits(uuid, text) from public, anon, authenticated;
grant execute on function public.billing_credit_balance(uuid) to service_role;
grant execute on function public.billing_spend_credits(uuid, uuid[]) to service_role;
grant execute on function public.billing_revoke_pack_credits(uuid, text) to service_role;
