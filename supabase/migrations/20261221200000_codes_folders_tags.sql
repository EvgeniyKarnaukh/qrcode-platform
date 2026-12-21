-- Dashboard-only metadata. Neither these rows nor their deletion changes a redirect.
-- Rollback: drop functions search_dashboard_codes/set_code_labels; drop trigger
-- code_labels_before_transfer on codes; drop function clear_code_labels_on_transfer;
-- drop code_label_links, code_labels; drop codes_folder_search_* indexes and
-- codes_id_owner_unique constraint. Keep pg_trgm if other features use it.
create extension if not exists pg_trgm with schema extensions;

create index codes_folder_search_name on public.codes using gin (name extensions.gin_trgm_ops);
create index codes_folder_search_slug on public.codes using gin (slug extensions.gin_trgm_ops);
create index codes_folder_search_destination on public.codes using gin (destination extensions.gin_trgm_ops);

create table public.code_labels (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('folder', 'tag')),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  unique (id, owner_id, kind)
);
create unique index code_labels_owner_kind_name on public.code_labels (owner_id, kind, lower(name));
alter table public.codes add constraint codes_id_owner_unique unique (id, owner_id);

create table public.code_label_links (
  code_id uuid not null,
  owner_id uuid not null,
  label_id uuid not null,
  kind text not null,
  primary key (code_id, label_id),
  foreign key (code_id, owner_id) references public.codes(id, owner_id) on delete cascade,
  foreign key (label_id, owner_id, kind) references public.code_labels(id, owner_id, kind) on delete cascade
);
create unique index code_label_links_one_folder on public.code_label_links (code_id) where kind = 'folder';
create index code_label_links_filter on public.code_label_links (owner_id, kind, label_id, code_id);
create index code_label_links_label on public.code_label_links (label_id);

alter table public.code_labels enable row level security;
alter table public.code_label_links enable row level security;
create policy "owner reads labels" on public.code_labels for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "owner reads code label links" on public.code_label_links for select to authenticated
  using ((select auth.uid()) = owner_id);
-- Like codes, writes must pass the server's account/role checks.
revoke insert, update, delete, truncate on public.code_labels, public.code_label_links from anon, authenticated;

-- Labels belong to the old account, not to the printed code. Clear links BEFORE
-- an ownership transfer (or owner deletion) so the composite FK never blocks it.
create function public.clear_code_labels_on_transfer() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.code_label_links where code_id = old.id;
  return new;
end;
$$;
revoke all on function public.clear_code_labels_on_transfer() from public, anon, authenticated;
create trigger code_labels_before_transfer before update of owner_id on public.codes
  for each row when (old.owner_id is distinct from new.owner_id)
  execute function public.clear_code_labels_on_transfer();

-- Transactional assignment, with a row lock to serialize concurrent edits/transfers.
-- FK constraints enforce account and kind even if a forged request reaches the RPC.
create function public.set_code_labels(p_owner uuid, p_code uuid, p_folder uuid, p_tags uuid[])
returns boolean language plpgsql set search_path = '' as $$
begin
  perform 1 from public.codes
    where id = p_code and owner_id = p_owner and status <> 'pending_payment'
    for update;
  if not found then return false; end if;
  delete from public.code_label_links where code_id = p_code and owner_id = p_owner;
  if p_folder is not null then
    insert into public.code_label_links (code_id, owner_id, label_id, kind)
      values (p_code, p_owner, p_folder, 'folder');
  end if;
  insert into public.code_label_links (code_id, owner_id, label_id, kind)
    select p_code, p_owner, tag, 'tag' from (select distinct unnest(p_tags) as tag) as tags;
  return true;
end;
$$;
revoke all on function public.set_code_labels(uuid, uuid, uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.set_code_labels(uuid, uuid, uuid, uuid[]) to service_role;

-- Literal, case-insensitive substring matching, not wildcard matching. The owner
-- index handles short terms; the trigram indexes support selective longer terms.
-- The result carries labels for the matching rows only, including archived codes.
create function public.search_dashboard_codes(
  p_owner uuid, p_query text, p_folder uuid, p_tag uuid, p_status text
) returns table(code jsonb, folder_id uuid, folder_name text, tag_ids uuid[], tag_names text[])
language sql stable set search_path = '' as $$
  select to_jsonb(c), labels.folder_id, labels.folder_name,
    coalesce(labels.tag_ids, '{}'::uuid[]), coalesce(labels.tag_names, '{}'::text[])
  from public.codes c
  cross join lateral (
    select
      (array_agg(l.id) filter (where l.kind = 'folder'))[1] as folder_id,
      (array_agg(l.name) filter (where l.kind = 'folder'))[1] as folder_name,
      array_agg(l.id order by l.name, l.id) filter (where l.kind = 'tag') as tag_ids,
      array_agg(l.name order by l.name, l.id) filter (where l.kind = 'tag') as tag_names
    from public.code_label_links a
    join public.code_labels l on l.id = a.label_id and l.owner_id = a.owner_id and l.kind = a.kind
    where a.code_id = c.id and a.owner_id = c.owner_id
  ) labels
  cross join lateral (
    select '%' || replace(replace(replace(p_query, chr(92), chr(92)||chr(92)), '%', chr(92)||'%'), '_', chr(92)||'_') || '%' as pattern
  ) q
  where c.owner_id = p_owner and c.status <> 'pending_payment'
    and (p_query = '' or c.name ilike q.pattern or c.slug ilike q.pattern or c.destination ilike q.pattern)
    and (p_folder is null or exists (
      select 1 from public.code_label_links f where f.code_id = c.id and f.owner_id = p_owner and f.kind = 'folder' and f.label_id = p_folder
    ))
    and (p_tag is null or exists (
      select 1 from public.code_label_links t where t.code_id = c.id and t.owner_id = p_owner and t.kind = 'tag' and t.label_id = p_tag
    ))
    and (p_status = 'all' or (p_status = 'archived' and c.status = 'archived')
      or (p_status = 'current' and c.status <> 'archived'))
  order by c.created_at desc, c.id desc;
$$;
revoke all on function public.search_dashboard_codes(uuid, text, uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.search_dashboard_codes(uuid, text, uuid, uuid, text) to service_role;
