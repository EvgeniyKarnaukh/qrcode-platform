-- analytics: scans per code of one owner on one UTC day (API scan webhooks, ADR 0011).
-- Rollback: drop function public.analytics_totals_on_day.
create function public.analytics_totals_on_day(p_owner uuid, p_day date)
returns table (code_id uuid, scans bigint)
language sql stable security definer set search_path = '' as $$
  select d.code_id, sum(d.scans)::bigint
  from public.scan_daily d
  join public.codes c on c.id = d.code_id
  where c.owner_id = p_owner and d.day = p_day
  group by d.code_id;
$$;
revoke all on function public.analytics_totals_on_day(uuid, date) from public, anon, authenticated;
grant execute on function public.analytics_totals_on_day(uuid, date) to service_role;
