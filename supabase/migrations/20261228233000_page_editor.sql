-- Service-only page editing and content-addressed image storage.
create table public.page_images (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  type text not null check (type in ('image/jpeg','image/webp')),
  bytes text,
  r2_bucket text,
  account_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  used_at timestamptz not null default now(),
  deleting boolean not null default false,
  check ((bytes is null) <> (r2_bucket is null))
);
create table public.page_image_uploads (
  image_id text references public.page_images(id) on delete cascade,
  account_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index page_image_uploads_account on public.page_image_uploads(account_id,created_at);
alter table public.page_images enable row level security;
alter table public.page_image_uploads enable row level security;
revoke all on public.page_images, public.page_image_uploads from public,anon,authenticated;
grant select,insert,update,delete on public.page_images, public.page_image_uploads to service_role;

create function public.reserve_page_image(p_id text,p_type text,p_bytes text,p_bucket text,p_account uuid)
returns text language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_account::text,0));
  if (select count(*) from public.page_image_uploads where account_id=p_account and created_at>now()-interval '1 day')>=60 then
    return 'limit';
  end if;
  insert into public.page_images(id,type,bytes,r2_bucket,account_id) values(p_id,p_type,p_bytes,p_bucket,p_account) on conflict(id) do nothing;
  perform 1 from public.page_images where id=p_id and not deleting for update;
  if not found then return 'failed'; end if;
  insert into public.page_image_uploads(image_id,account_id) values(p_id,p_account);
  update public.page_images set used_at=now() where id=p_id;
  return 'ok';
end $$;

create function public.save_code_page(p_account uuid,p_user uuid,p_code uuid,p_version timestamptz,p_content jsonb)
returns text language plpgsql set search_path = '' as $$
declare previous public.code_pages%rowtype;
declare image text;
declare field text;
begin
  perform 1 from public.codes where id=p_code and owner_id=p_account and content_type='page' and status in ('active','archived') for update;
  if not found then return 'denied'; end if;
  select * into previous from public.code_pages where code_id=p_code for update;
  if previous.updated_at is distinct from p_version then return 'conflict'; end if;
  foreach field in array array['cover','logo'] loop
    image := p_content->field->>'file';
    if image is not null then
      perform 1 from public.page_images where id=image and not deleting and
        (previous.content->field->>'file'=image or exists(select 1 from public.page_image_uploads where image_id=image and account_id=p_account)) for update;
      if not found then return 'image'; end if;
      update public.page_images set used_at=now() where id=image;
    end if;
    update public.page_images set used_at=now() where id=previous.content->field->>'file';
  end loop;
  insert into public.code_pages(code_id,content,updated_by) values(p_code,p_content,p_user)
    on conflict(code_id) do update set content=excluded.content,updated_by=excluded.updated_by;
  return (select updated_at::text from public.code_pages where code_id=p_code);
end $$;

create function public.switch_code_to_page(p_code uuid,p_account uuid,p_content jsonb)
returns boolean language plpgsql set search_path = '' as $$
begin
  perform 1 from public.codes where id=p_code and owner_id=p_account and content_type='url' and status in ('active','archived') for update;
  if not found then return false; end if;
  insert into public.code_pages(code_id,content) values(p_code,p_content) on conflict(code_id) do nothing;
  update public.codes set content_type='page' where id=p_code;
  return true;
end $$;

create function public.claim_unused_page_image(p_id text,p_before timestamptz)
returns boolean language plpgsql set search_path = '' as $$
begin
  perform 1 from public.page_images where id=p_id and used_at<p_before for update;
  if not found then return false; end if;
  if exists(select 1 from public.code_pages where content->'cover'->>'file'=p_id or content->'logo'->>'file'=p_id) then return false; end if;
  update public.page_images set deleting=true where id=p_id;
  return true;
end $$;
revoke all on function public.reserve_page_image(text,text,text,text,uuid),public.save_code_page(uuid,uuid,uuid,timestamptz,jsonb),public.switch_code_to_page(uuid,uuid,jsonb),public.claim_unused_page_image(text,timestamptz) from public,anon,authenticated;
grant execute on function public.reserve_page_image(text,text,text,text,uuid),public.save_code_page(uuid,uuid,uuid,timestamptz,jsonb),public.switch_code_to_page(uuid,uuid,jsonb),public.claim_unused_page_image(text,timestamptz) to service_role;

create index code_pages_cover_file on public.code_pages ((content->'cover'->>'file'));
create index code_pages_logo_file on public.code_pages ((content->'logo'->>'file'));
create index page_images_used_at on public.page_images(used_at);
create function public.unused_page_images(p_before timestamptz)
returns table(id text,r2_bucket text) language sql set search_path = '' as $$
  select i.id,i.r2_bucket from public.page_images i
  where i.used_at<p_before and not exists(
    select 1 from public.code_pages p where p.content->'cover'->>'file'=i.id or p.content->'logo'->>'file'=i.id
  ) order by i.used_at limit 500
$$;
revoke all on function public.unused_page_images(timestamptz) from public,anon,authenticated;
grant execute on function public.unused_page_images(timestamptz) to service_role;
-- Rollback: before any page is sold, remove functions and image tables. After
-- sales, roll back application changes only; retain page rows/assets and the
-- page content type so previously printed codes keep working.
