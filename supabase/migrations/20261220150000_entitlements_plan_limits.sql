-- entitlements: plan limits the founder can change without a deploy.
-- Defaults live in code (modules/entitlements/domain/plans.ts). A row here overrides
-- the limits of one plan, key by key, for example:
--   insert into public.plan_limits (plan, limits)
--   values ('business', '{"includedCodesPerMonth": 2}')
--   on conflict (plan) do update set limits = excluded.limits;
-- Unknown keys and bad values are ignored by the code, so a typo can never lock anyone out.
-- Rollback: drop table public.plan_limits.

create table public.plan_limits (
  plan text primary key check (plan in ('free', 'business', 'agency')),
  limits jsonb not null default '{}'::jsonb check (jsonb_typeof(limits) = 'object'),
  note text,
  updated_at timestamptz not null default now()
);

create trigger plan_limits_touch before update on public.plan_limits
  for each row execute function public.touch_updated_at();

alter table public.plan_limits enable row level security;

-- Limits are public facts (the pricing page shows them). Only the server writes them.
create policy "anyone reads plan limits" on public.plan_limits
  for select to anon, authenticated
  using (true);
