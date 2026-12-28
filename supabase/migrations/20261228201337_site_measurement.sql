-- Rollback: drop marketing_sources, marketing_found and billing_subscription_source functions,
-- drop share_links and subscription_checkout_sources, remove source and found_by from orders/subscriptions.
alter table public.orders add column source jsonb, add column found_by text
  check (found_by in ('search','ad','ai','social','friend','print','other'));
alter table public.subscriptions add column source jsonb, add column found_by text
  check (found_by in ('search','ad','ai','social','friend','print','other'));

-- Stripe does not assign a subscription id at checkout creation. Match the two halves
-- in either order (checkout start and paid checkout webhook/done page).
create table public.subscription_checkout_sources (
  session_id text primary key,
  stripe_subscription_id text,
  source jsonb,
  created_at timestamptz not null default now()
);
alter table public.subscription_checkout_sources enable row level security;
revoke all on public.subscription_checkout_sources from anon, authenticated;
grant all on public.subscription_checkout_sources to service_role;

create function public.billing_subscription_source(p_session text, p_subscription text, p_source jsonb)
returns void language plpgsql set search_path = '' as $$
declare matched public.subscription_checkout_sources%rowtype;
begin
  delete from public.subscription_checkout_sources where created_at < now() - interval '90 days';
  insert into public.subscription_checkout_sources as current_match(session_id, stripe_subscription_id, source)
  values (p_session, p_subscription, p_source)
  on conflict (session_id) do update set
    stripe_subscription_id = coalesce(current_match.stripe_subscription_id, excluded.stripe_subscription_id),
    source = coalesce(current_match.source, excluded.source)
  returning * into matched;
  if matched.stripe_subscription_id is not null and matched.source is not null then
    update public.subscriptions set source = matched.source where stripe_subscription_id = matched.stripe_subscription_id and source is null;
    delete from public.subscription_checkout_sources where session_id = matched.session_id;
  end if;
end;
$$;
revoke all on function public.billing_subscription_source(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.billing_subscription_source(text,text,jsonb) to service_role;

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  channel text not null check (channel in ('google_ads','chatgpt_ads','facebook','instagram','tiktok','linkedin','email','print','partner','other')),
  path text not null check (path ~ '^/([a-z0-9-]+/)*[a-z0-9-]*$'),
  campaign text not null unique check (campaign ~ '^[a-z0-9._-]{1,60}$'),
  created_at timestamptz not null default now(),
  archived_at timestamptz
);
alter table public.share_links enable row level security;
revoke all on public.share_links from anon, authenticated;
grant all on public.share_links to service_role;

-- Every paid order and invoice is counted once; test and live payments never mix.
-- Only actual EUR receipts are summed (no pretend FX rates). Refunds/disputes
-- stay in the count and are excluded from revenue and average.
create function public.marketing_sources(p_since timestamptz, p_touch text)
returns table (source text, medium text, campaign text, livemode boolean, orders bigint, euros bigint, average numeric, stopped bigint)
language sql stable set search_path = '' as $$
  with purchases as (
    select o.source, o.livemode, o.status::text as status, o.amount_total as amount, o.currency, o.paid_at from public.orders o
    where o.status in ('paid','refunded','disputed')
    union all
    select s.source, i.livemode, i.status, i.amount_paid, i.currency, i.paid_at
    from public.subscription_invoices i join public.subscriptions s on s.id = i.subscription_id
  ), grouped as (
    select p.source -> (case when p_touch = 'first' then 'first' else 'last' end) as touch, p.*
    from purchases p where p_since is null or p.paid_at >= p_since
  ), totals as (
    select g.touch->>'source' as src, coalesce(g.touch->>'medium','') as med, coalesce(g.touch->>'campaign','') as cmp,
      g.livemode, count(*) as orders,
      coalesce(sum(g.amount) filter (where g.status = 'paid' and g.currency = 'eur'),0) as euros,
      coalesce(avg(g.amount) filter (where g.status = 'paid' and g.currency = 'eur'),0) as average,
      count(*) filter (where g.status in ('refunded','disputed')) as stopped
    from grouped g group by 1,2,3,4
  )
  select t.src,t.med,t.cmp,t.livemode,t.orders,t.euros,t.average,t.stopped from totals t
  union all
  select null::text,'','',m.live,0::bigint,0::bigint,0::numeric,0::bigint
  from (values (true),(false)) m(live)
  where not exists (select 1 from totals t where t.src is null and t.livemode = m.live);
$$;
revoke all on function public.marketing_sources(timestamptz,text) from public, anon, authenticated;
grant execute on function public.marketing_sources(timestamptz,text) to service_role;

create function public.marketing_found(p_since timestamptz)
returns table (answer text, livemode boolean, orders bigint, euros bigint)
language sql stable set search_path = '' as $$
  with purchases as (
    select o.found_by, o.livemode, o.status::text as status, o.amount_total as amount, o.currency, o.paid_at from public.orders o
    where o.status in ('paid','refunded','disputed')
    union all
    select s.found_by, i.livemode, i.status, i.amount_paid, i.currency, i.paid_at
    from public.subscription_invoices i join public.subscriptions s on s.id = i.subscription_id
  )
  select p.found_by,p.livemode,count(*),
    coalesce(sum(p.amount) filter (where p.status = 'paid' and p.currency = 'eur'),0)
  from purchases p where p.found_by is not null and (p_since is null or p.paid_at >= p_since)
  group by 1,2;
$$;
revoke all on function public.marketing_found(timestamptz) from public, anon, authenticated;
grant execute on function public.marketing_found(timestamptz) to service_role;
