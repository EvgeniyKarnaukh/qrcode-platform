-- billing: one Stripe Checkout per order. Phase 1 sells one permanent code per order;
-- quantity is here so packs (10, 50) reuse the table.

create type public.order_status as enum ('open', 'paid', 'refunded', 'disputed', 'expired');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code_id uuid references public.codes (id) on delete restrict,
  user_id uuid references auth.users (id) on delete set null,
  sku text not null default 'permanent_single',
  quantity integer not null default 1 check (quantity > 0),
  status public.order_status not null default 'open',
  email text,
  amount_total integer,
  currency text,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  livemode boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_idx on public.orders (user_id) where user_id is not null;

create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;

create policy "buyers read their orders" on public.orders
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Finds an existing account for a buyer who paid without signing in.
-- Only the server (service role) may call it.
create function public.billing_user_id_by_email(p_email text) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1;
$$;

revoke all on function public.billing_user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.billing_user_id_by_email(text) to service_role;
