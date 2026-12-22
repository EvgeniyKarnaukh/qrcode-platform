-- C-09: reusable visual styles, independent of the lifetime of a paid code.
-- Rollback: drop function public.create_brand_kit(uuid,text,jsonb,integer);
-- then drop table public.brand_kits. Existing code designs remain untouched.
create table public.brand_kits (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60 and char_length(name) <= 60),
  style jsonb not null check (jsonb_typeof(style) = 'object' and octet_length(style::text) <= 300000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index brand_kits_account_idx on public.brand_kits (account_id, created_at, id);
create trigger brand_kits_touch before update on public.brand_kits
  for each row execute function public.touch_updated_at();
alter table public.brand_kits enable row level security;

-- As in ADR 0010: the account owner is the only member who may read directly.
-- Team members read via server code after the plan, role and seat checks;
-- merely having an old membership row must not grant access after cancellation.
create policy "owners read their brand kits" on public.brand_kits
  for select to authenticated using ((select auth.uid()) = account_id);
revoke insert, update, delete on public.brand_kits from anon, authenticated;

-- The server supplies the current entitlement limit, not the browser.
-- Serialize creates per account so parallel requests cannot exceed it.
create function public.create_brand_kit(p_account uuid, p_name text, p_style jsonb, p_limit integer)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_account::text, 709));
  if p_limit is null or p_limit <= 0 or
     (select count(*) from public.brand_kits where account_id = p_account) >= p_limit then
    return null;
  end if;
  insert into public.brand_kits(account_id, name, style) values (p_account, p_name, p_style)
    returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.create_brand_kit(uuid,text,jsonb,integer) from public, anon, authenticated;
grant execute on function public.create_brand_kit(uuid,text,jsonb,integer) to service_role;
