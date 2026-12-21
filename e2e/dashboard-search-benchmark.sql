-- Run against LOCAL Supabase only; all fixture changes roll back.
begin;
insert into auth.users (id, email) values
  ('b8a10b01-11c3-4f13-92fa-a33bd67ac001', 'c03-benchmark@example.invalid'),
  ('b8a10b01-11c3-4f13-92fa-a33bd67ac002', 'c03-isolation@example.invalid');
insert into public.codes (owner_id, slug, name, destination, status)
select 'b8a10b01-11c3-4f13-92fa-a33bd67ac001', 'c03-benchmark-'||n,
  case when n=42 then 'Menu 50%_off' else 'Code '||n end,
  'https://example.com/item-'||n,
  case when n=42 then 'archived'::public.code_status else 'active'::public.code_status end
from generate_series(1,500) n;
insert into public.code_labels (id, owner_id, kind, name) values
  ('b8a10b01-11c3-4f13-92fa-a33bd67ac003', 'b8a10b01-11c3-4f13-92fa-a33bd67ac001', 'folder', 'Menus'),
  ('b8a10b01-11c3-4f13-92fa-a33bd67ac004', 'b8a10b01-11c3-4f13-92fa-a33bd67ac001', 'tag', 'Lunch'),
  ('b8a10b01-11c3-4f13-92fa-a33bd67ac005', 'b8a10b01-11c3-4f13-92fa-a33bd67ac002', 'tag', 'Private');

select public.set_code_labels(
  'b8a10b01-11c3-4f13-92fa-a33bd67ac001', (select id from public.codes where slug='c03-benchmark-42'),
  'b8a10b01-11c3-4f13-92fa-a33bd67ac003', array['b8a10b01-11c3-4f13-92fa-a33bd67ac004']::uuid[]
);
analyze public.codes;
analyze public.code_labels;
analyze public.code_label_links;

-- Exactly the production RPC for a selective literal substring and the unfiltered list.
explain (analyze, buffers) select * from public.search_dashboard_codes(
  'b8a10b01-11c3-4f13-92fa-a33bd67ac001', '50%_off', null, null, 'all'
);
explain (analyze, buffers) select * from public.search_dashboard_codes(
  'b8a10b01-11c3-4f13-92fa-a33bd67ac001', '', null, null, 'all'
);
do $$
declare
  owner uuid := 'b8a10b01-11c3-4f13-92fa-a33bd67ac001';
  other_owner uuid := 'b8a10b01-11c3-4f13-92fa-a33bd67ac002';
  target_code uuid := (select id from public.codes where slug='c03-benchmark-42');
  folder uuid := 'b8a10b01-11c3-4f13-92fa-a33bd67ac003';
  tag uuid := 'b8a10b01-11c3-4f13-92fa-a33bd67ac004';
begin
  if (select count(*) from public.search_dashboard_codes(owner,'',null,null,'all')) <> 500 then
    raise exception 'incorrect fixture count';
  end if;
  if (select count(*) from public.search_dashboard_codes(owner,'50%_off',folder,tag,'archived')) <> 1 then
    raise exception 'literal search or combined filters failed';
  end if;
  if (select count(*) from public.search_dashboard_codes(other_owner,'50%_off',null,null,'all')) <> 0 then
    raise exception 'cross-account read';
  end if;
  begin
    perform public.set_code_labels(owner,target_code,null,array['b8a10b01-11c3-4f13-92fa-a33bd67ac005']::uuid[]);
    raise exception 'cross-account write';
  exception when foreign_key_violation then null;
  end;
  if (select count(*) from public.search_dashboard_codes(owner,'50%_off',folder,tag,'archived')) <> 1 then
    raise exception 'invalid write did not roll back';
  end if;
  delete from public.code_labels where id=folder;
  if not exists (select 1 from public.search_dashboard_codes(owner,'50%_off',null,tag,'archived') where folder_id is null) then
    raise exception 'folder deletion removed or changed code';
  end if;
  update public.codes set owner_id=other_owner where id=target_code;
  if exists (select 1 from public.code_label_links a where a.code_id=target_code) then
    raise exception 'transfer retained old labels';
  end if;
  if not exists (select 1 from public.search_dashboard_codes(other_owner,'50%_off',null,null,'archived')
    where code->>'destination'='https://example.com/item-42' and cardinality(tag_ids)=0) then
    raise exception 'transfer changed destination or archive state';
  end if;
end $$;
rollback;
