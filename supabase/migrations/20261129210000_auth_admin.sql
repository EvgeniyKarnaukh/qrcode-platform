-- auth: who may open /admin, and the user list the admin panel reads.
-- Add an admin: insert into public.admin_members (user_id) select id from auth.users where email = '<email>';
-- Rollback: drop the table and the two functions.

create table public.admin_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);
-- No policies: only the server (service role) reads it.
alter table public.admin_members enable row level security;

-- Admin user list needs emails; auth.users is not exposed through the API.
create function public.admin_list_users(p_search text, p_limit integer, p_offset integer)
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, code_count bigint, total bigint)
language sql stable security definer set search_path = '' as $$
  with matched as (
    select u.id, u.email::text as email, u.created_at, u.last_sign_in_at
    from auth.users u
    where p_search is null or p_search = '' or u.email ilike '%' || p_search || '%'
  )
  select m.id, m.email, m.created_at, m.last_sign_in_at,
         (select count(*) from public.codes c where c.owner_id = m.id and c.status <> 'pending_payment'),
         count(*) over ()
  from matched m
  order by m.created_at desc
  limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0);
$$;

create function public.admin_user_emails(p_ids uuid[])
returns table (id uuid, email text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.email::text from auth.users u where u.id = any (p_ids);
$$;

revoke all on function public.admin_list_users(text, integer, integer) from public, anon, authenticated;
revoke all on function public.admin_user_emails(uuid[]) from public, anon, authenticated;
grant execute on function public.admin_list_users(text, integer, integer) to service_role;
grant execute on function public.admin_user_emails(uuid[]) to service_role;
