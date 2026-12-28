-- Rollback before C-39 enables creation: drop page_settings and code_pages,
-- then restore the original codes_content_type_check. Once pages exist, keep
-- the tables and constraint; removing them would break printed paid codes.
alter table public.codes drop constraint codes_content_type_check;
alter table public.codes add constraint codes_content_type_check
  check (content_type in ('url','text','wifi','vcard','email','phone','sms','whatsapp','location','page'));

create table public.code_pages (
  code_id uuid primary key references public.codes(id) on delete cascade,
  content jsonb not null check (octet_length(content::text) <= 16384),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create table public.page_settings (
  code_id uuid primary key references public.codes(id) on delete cascade,
  account_id uuid not null references auth.users(id) on delete cascade,
  form jsonb,
  booking jsonb,
  updated_at timestamptz not null default now()
);
alter table public.code_pages enable row level security;
alter table public.page_settings enable row level security;
revoke all on public.code_pages, public.page_settings from public, anon, authenticated;
grant select, insert, update, delete on public.code_pages, public.page_settings to service_role;
create trigger code_pages_touch before update on public.code_pages
  for each row execute function public.touch_updated_at();
create trigger page_settings_touch before update on public.page_settings
  for each row execute function public.touch_updated_at();
