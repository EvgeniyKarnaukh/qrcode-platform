-- analytics: scan counts by day, country and device. See docs/adr/0006-scan-analytics.md.
-- No IP address, no full user agent, no cookie, no per-scan row is ever stored:
-- only daily counters, plus short-lived message ids so a retried queue batch is not counted twice.

create table public.scan_daily (
  code_id uuid not null references public.codes (id) on delete cascade,
  day date not null,
  country text not null check (country ~ '^([A-Z]{2}|XX)$'),   -- XX = unknown
  device text not null check (device in ('mobile', 'tablet', 'desktop', 'other')),
  os text not null check (os in ('ios', 'android', 'windows', 'macos', 'linux', 'other')),
  scans integer not null check (scans > 0),
  primary key (code_id, day, country, device, os)
);

create index scan_daily_day_idx on public.scan_daily (day);

-- Ids of queue messages already counted. Kept for 3 days (queue retention is 24 h on the free plan).
create table public.scan_receipts (
  message_id text primary key check (char_length(message_id) <= 64),
  received_at timestamptz not null default now()
);

create index scan_receipts_received_idx on public.scan_receipts (received_at);

-- Weekly digest settings per account. Missing row = digest on.
create table public.analytics_digest_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  weekly_digest boolean not null default true,
  last_sent_week date,
  updated_at timestamptz not null default now()
);

create trigger analytics_digest_settings_touch before update on public.analytics_digest_settings
  for each row execute function public.touch_updated_at();

alter table public.scan_daily enable row level security;
alter table public.scan_receipts enable row level security;
alter table public.analytics_digest_settings enable row level security;

create policy "owners read scans of their codes" on public.scan_daily
  for select to authenticated
  using (exists (select 1 from public.codes c where c.id = code_id and c.owner_id = (select auth.uid())));

create policy "users read their digest settings" on public.analytics_digest_settings
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Counts a batch of scans. Each element: {id, codeId, day, country, device, os}.
-- Skips ids already counted, codes with scan counting off, and codes that do not resolve.
-- Returns how many scans were counted.
create function public.analytics_record_scans(p_scans jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_counted integer;
begin
  with input as (
    select * from jsonb_to_recordset(p_scans)
      as s(id text, "codeId" uuid, day date, country text, device text, os text)
  ),
  fresh as (
    insert into public.scan_receipts (message_id)
    select id from input where id is not null
    on conflict (message_id) do nothing
    returning message_id
  ),
  counted as (
    select i."codeId" as code_id, i.day,
      case when i.country ~ '^[A-Z]{2}$' then i.country else 'XX' end as country,
      case when i.device in ('mobile', 'tablet', 'desktop') then i.device else 'other' end as device,
      case when i.os in ('ios', 'android', 'windows', 'macos', 'linux') then i.os else 'other' end as os,
      count(*)::integer as scans
    from input i
    join fresh f on f.message_id = i.id
    join public.codes c on c.id = i."codeId"
    where c.analytics_enabled
      and c.status in ('active', 'archived')
      and i.day between current_date - 2 and current_date + 1
    group by 1, 2, 3, 4, 5
  ),
  upserted as (
    insert into public.scan_daily as d (code_id, day, country, device, os, scans)
    select code_id, day, country, device, os, scans from counted
    on conflict (code_id, day, country, device, os) do update set scans = d.scans + excluded.scans
    returning 1
  )
  select coalesce(sum(scans), 0)::integer into v_counted from counted;

  delete from public.scan_receipts where received_at < now() - interval '3 days';
  return v_counted;
end;
$$;

-- Scan totals per code of one owner since a day (dashboard list and weekly digest).
create function public.analytics_totals_by_code(p_owner uuid, p_since date)
returns table (code_id uuid, scans bigint)
language sql stable security definer set search_path = '' as $$
  select d.code_id, sum(d.scans)::bigint
  from public.scan_daily d
  join public.codes c on c.id = d.code_id
  where c.owner_id = p_owner and d.day >= p_since
  group by d.code_id;
$$;

-- Owners who had at least one scan since a day and have the digest on (weekly digest).
create function public.analytics_digest_recipients(p_since date, p_week date)
returns table (user_id uuid, email text)
language sql stable security definer set search_path = '' as $$
  select distinct u.id, u.email::text
  from public.scan_daily d
  join public.codes c on c.id = d.code_id
  join auth.users u on u.id = c.owner_id
  left join public.analytics_digest_settings s on s.user_id = u.id
  where d.day >= p_since
    and u.email is not null
    and coalesce(s.weekly_digest, true)
    and (s.last_sent_week is null or s.last_sent_week < p_week);
$$;

revoke all on function public.analytics_record_scans(jsonb) from public, anon, authenticated;
revoke all on function public.analytics_totals_by_code(uuid, date) from public, anon, authenticated;
revoke all on function public.analytics_digest_recipients(date, date) from public, anon, authenticated;
grant execute on function public.analytics_record_scans(jsonb) to service_role;
grant execute on function public.analytics_totals_by_code(uuid, date) to service_role;
grant execute on function public.analytics_digest_recipients(date, date) to service_role;
