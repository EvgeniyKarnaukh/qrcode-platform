-- marketing: waitlist for products not on sale yet (Business, Agency, Partner, packs).
-- Only the server (service role) reads or writes it. One row per email and plan.

create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254 and email = lower(email)),
  plan text not null check (plan in ('business', 'agency', 'partner', 'pack_10', 'pack_50')),
  period text check (period in ('monthly', 'yearly')),
  company text check (char_length(company) <= 120),
  source text check (char_length(source) <= 64),
  consented_at timestamptz not null default now(),
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, plan)
);

create trigger waitlist_signups_touch before update on public.waitlist_signups
  for each row execute function public.touch_updated_at();

-- No policies: anon and signed-in users cannot read the list.
alter table public.waitlist_signups enable row level security;
