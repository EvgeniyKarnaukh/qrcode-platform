-- codes: dynamic QR codes. See docs/adr/0003-paid-code-never-stops.md.
-- A code is never deleted. Deleting a user keeps their codes working (owner_id set to null).

create type public.code_status as enum (
  'pending_payment', -- reserved slug, checkout not finished; never resolves
  'active',
  'archived',        -- hidden in the dashboard, still redirects
  'blocked',         -- abuse review
  'refunded',
  'disputed'
);

create table public.codes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,48}$'),
  owner_id uuid references auth.users (id) on delete set null,
  name text check (char_length(name) <= 120),
  content_type text not null default 'url'
    check (content_type in ('url','text','wifi','vcard','email','phone','sms','whatsapp','location')),
  destination text check (char_length(destination) <= 2048),
  status public.code_status not null default 'pending_payment',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index codes_owner_idx on public.codes (owner_id) where owner_id is not null;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger codes_touch before update on public.codes
  for each row execute function public.touch_updated_at();

-- Owners can read their own codes. All writes go through the server (service role)
-- after it checks the signed-in user, so no insert/update/delete policies here.
alter table public.codes enable row level security;

create policy "owners read their codes" on public.codes
  for select to authenticated
  using ((select auth.uid()) = owner_id and status <> 'pending_payment');
