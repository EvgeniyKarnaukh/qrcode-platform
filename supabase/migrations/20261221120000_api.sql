-- api: public API v1 keys, daily request counters and scan webhooks (ADR 0011).
-- Keys belong to an account (the paying user). Only the SHA-256 of a key is stored.
-- The API reads and changes codes only through modules/codes, so nothing here can
-- stop a code (ADR 0003). All access goes through the server (service role).
-- Rollback: drop function public.api_take_request; drop table public.api_idempotency,
-- public.webhook_endpoints, public.api_usage, public.api_keys.

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  -- First 12 characters, shown in the list so people can tell keys apart.
  display_prefix text not null check (char_length(display_prefix) = 12),
  key_hash text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index api_keys_account_idx on public.api_keys (account_id);

alter table public.api_keys enable row level security;

create policy "owners read their api keys" on public.api_keys
  for select to authenticated
  using ((select auth.uid()) = account_id);

-- Requests per account per UTC day. Counted before the request runs.
create table public.api_usage (
  account_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  requests integer not null default 0 check (requests >= 0),
  primary key (account_id, day)
);

alter table public.api_usage enable row level security;

create policy "owners read their api usage" on public.api_usage
  for select to authenticated
  using ((select auth.uid()) = account_id);

-- Counts one request and returns the new count, or -1 (not counted) when the limit is reached.
-- One statement, so concurrent requests can never pass the limit together.
create function public.api_take_request(p_account uuid, p_day date, p_limit integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_count integer;
begin
  if p_limit <= 0 then
    return -1;
  end if;
  insert into public.api_usage as u (account_id, day, requests)
  values (p_account, p_day, 1)
  on conflict (account_id, day) do update set requests = u.requests + 1
    where u.requests < p_limit
  returning u.requests into v_count;
  return coalesce(v_count, -1);
end;
$$;
revoke all on function public.api_take_request(uuid, date, integer) from public, anon, authenticated;
grant execute on function public.api_take_request(uuid, date, integer) to service_role;

-- POST /codes with an Idempotency-Key: the first request reserves the key, then records the
-- batch it made, so a retry returns the same codes instead of spending credits again.
create table public.api_idempotency (
  account_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (char_length(key) between 8 and 100),
  batch_id uuid,
  created_at timestamptz not null default now(),
  primary key (account_id, key)
);

alter table public.api_idempotency enable row level security;
-- No client policy: only the server reads it.

create table public.webhook_endpoints (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users (id) on delete cascade,
  url text not null check (url like 'https://%' and char_length(url) <= 2048),
  -- Signing secret (whsec_…). Needed in clear to sign, so it is shown once at creation and
  -- the table has no client read policy at all.
  secret text not null,
  events text[] not null default array['scans.daily'] check (events <@ array['scans.daily']),
  enabled boolean not null default true,
  consecutive_failures integer not null default 0,
  last_delivery_at timestamptz,
  last_status integer,
  last_sent_day date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index webhook_endpoints_account_idx on public.webhook_endpoints (account_id);

create trigger webhook_endpoints_touch before update on public.webhook_endpoints
  for each row execute function public.touch_updated_at();

alter table public.webhook_endpoints enable row level security;
-- No client policy: endpoints (and their secrets) are read only by the server.
