-- files (L-07, ADR 0013): uploaded logos, stored once per picture instead of inside every design.
-- Cloudflare R2 serves them; this table keeps a copy, so a code never loses its logo when R2 is
-- unreachable. Designs saved before this migration keep their logo inline and stay valid.
-- Rollback: first put the pictures back into the designs, then drop the functions, index and table:
--   update public.codes c set style = jsonb_set(c.style, '{logo}',
--     jsonb_build_object('kind', 'image', 'dataUrl', 'data:image/png;base64,' || f.png))
--   from public.logo_files f where c.style->'logo'->>'file' = f.id;   -- the same for public.brand_kits
create table public.logo_files (
  -- SHA-256 of the PNG, in hex: the same logo is one file, and a file never changes.
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  png text not null check (length(png) between 1 and 200000), -- base64
  -- The R2 bucket that has this file; null until it is copied there.
  r2_bucket text,
  created_at timestamptz not null default now(),
  -- Last time a design was saved with it. Unused files go 30 days after this.
  used_at timestamptz not null default now()
);

-- Only the server (service role) touches it: RLS on, no policies.
alter table public.logo_files enable row level security;
revoke all on public.logo_files from anon, authenticated;

create index codes_logo_file_idx on public.codes ((style->'logo'->>'file'))
  where style->'logo'->>'file' is not null;

-- Files that no code (paid, archived or waiting for payment) and no brand kit uses any more.
create function public.unused_logo_files(p_before timestamptz, p_limit integer)
returns setof text language sql stable security invoker set search_path = '' as $$
  select f.id from public.logo_files f
  where f.used_at < p_before
    and not exists (select 1 from public.codes c where c.style->'logo'->>'file' = f.id)
    and not exists (select 1 from public.brand_kits k where k.style->'logo'->>'file' = f.id)
  order by f.used_at
  limit p_limit;
$$;

-- Checks again while deleting: a file saved in a design a moment ago stays.
create function public.delete_unused_logo_files(p_ids text[], p_before timestamptz)
returns integer language sql volatile security invoker set search_path = '' as $$
  with gone as (
    delete from public.logo_files f
    where f.id = any(p_ids)
      and f.used_at < p_before
      and not exists (select 1 from public.codes c where c.style->'logo'->>'file' = f.id)
      and not exists (select 1 from public.brand_kits k where k.style->'logo'->>'file' = f.id)
    returning 1
  )
  select count(*)::integer from gone;
$$;

revoke all on function public.unused_logo_files(timestamptz, integer) from public, anon, authenticated;
revoke all on function public.delete_unused_logo_files(text[], timestamptz) from public, anon, authenticated;
grant execute on function public.unused_logo_files(timestamptz, integer) to service_role;
grant execute on function public.delete_unused_logo_files(text[], timestamptz) to service_role;
