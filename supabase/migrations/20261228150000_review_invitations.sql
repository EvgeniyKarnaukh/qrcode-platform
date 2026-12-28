-- Review invitations through Trustpilot (ADR 0017).
-- billing: what the buyer answered at checkout. null = the question was not shown, so they are never asked.
-- reviews: who was asked already, as a hash of the email, so that everyone is asked at most once.
-- Rollback: drop table review_invitations, function billing_review_candidates and both columns.

alter table public.orders add column review_ask boolean;
alter table public.subscriptions add column review_ask boolean;

-- Paying customers of a period, oldest payment first, one row per email. Live payments only: a test
-- purchase must never send an email. Refunded and disputed purchases stay in on purpose: leaving out
-- unhappy buyers would be a selection, which Trustpilot forbids. A deleted account (user_id null) is out.
-- One "do not ask me" on any purchase of the same email is enough to leave the person out.
create function public.billing_review_candidates(p_from timestamptz, p_to timestamptz)
returns table (reference text, email text, name text, paid_at timestamptz)
language sql stable security definer set search_path = '' as $$
  with purchases as (
    select o.id::text as reference, lower(o.email) as email, o.buyer_name as name, o.paid_at, o.review_ask, o.livemode
    from public.orders o
    where o.user_id is not null and o.email <> ''
    union all
    select i.id::text, lower(u.email), null, case when i.amount_paid > 0 then i.paid_at end, s.review_ask, i.livemode
    from public.subscription_invoices i
    join public.subscriptions s on s.id = i.subscription_id
    join auth.users u on u.id = i.user_id
    where u.email <> ''
  )
  select f.reference, f.email, f.name, f.paid_at
  from (
    select distinct on (p.email) p.reference, p.email, p.name, p.paid_at
    from purchases p
    where p.livemode and p.review_ask and p.paid_at >= p_from and p.paid_at < p_to
      and not exists (select 1 from purchases d where d.email = p.email and d.review_ask = false and d.paid_at is not null)
    order by p.email, p.paid_at
  ) f
  order by f.paid_at;
$$;

revoke all on function public.billing_review_candidates(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.billing_review_candidates(timestamptz, timestamptz) to service_role;

create table public.review_invitations (
  email_hash text primary key,
  created_at timestamptz not null default now()
);

create index review_invitations_created_idx on public.review_invitations (created_at);

-- No policies: only the server (service role) reads it.
alter table public.review_invitations enable row level security;
