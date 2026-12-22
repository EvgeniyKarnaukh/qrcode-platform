-- L-13: customers' own domains for short links (ADR 0015).
-- Losing the subscription never touches a row here: connected domains keep working.
-- Rollback: drop function public.create_custom_domain(uuid,text,text,integer); drop table public.custom_domains;
create table public.custom_domains (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  hostname text not null check (hostname ~ '^[a-z0-9-]+(\.[a-z0-9-]+){2,}$' and char_length(hostname) <= 100),
  -- First label of the CNAME target. Proves that this account, not another one, set the record.
  token text not null unique check (token ~ '^[a-z0-9]{16}$'),
  status text not null default 'waiting_dns' check (status in ('waiting_dns', 'issuing', 'active')),
  -- Id of the custom hostname at Cloudflare, once the DNS record was seen.
  cf_hostname_id text,
  -- An active domain whose last checks failed.
  broken boolean not null default false,
  checked_at timestamptz,
  activated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (account_id, hostname)
);
-- Typing a name reserves nothing: only a proven DNS record does.
create unique index custom_domains_proven_host_idx on public.custom_domains (hostname) where status <> 'waiting_dns';
create index custom_domains_status_idx on public.custom_domains (status, checked_at);
create trigger custom_domains_touch before update on public.custom_domains
  for each row execute function public.touch_updated_at();

alter table public.custom_domains enable row level security;
create policy "owners read their domains" on public.custom_domains
  for select to authenticated using ((select auth.uid()) = account_id);
revoke insert, update, delete on public.custom_domains from anon, authenticated;

-- Serialized per account, so parallel requests cannot pass the plan's limit.
create function public.create_custom_domain(p_account uuid, p_hostname text, p_token text, p_limit integer)
returns text language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_account::text, 713));
  if exists (select 1 from public.custom_domains where account_id = p_account and hostname = p_hostname) then
    return 'exists';
  end if;
  if exists (select 1 from public.custom_domains where hostname = p_hostname and status <> 'waiting_dns') then
    return 'taken';
  end if;
  if p_limit is null or (select count(*) from public.custom_domains where account_id = p_account) >= p_limit then
    return 'limit';
  end if;
  insert into public.custom_domains(account_id, hostname, token) values (p_account, p_hostname, p_token);
  return 'created';
end;
$$;
revoke all on function public.create_custom_domain(uuid,text,text,integer) from public, anon, authenticated;
grant execute on function public.create_custom_domain(uuid,text,text,integer) to service_role;
