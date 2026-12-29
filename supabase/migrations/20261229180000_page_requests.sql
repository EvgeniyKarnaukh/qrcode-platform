-- Service-only contact requests. Rollback before enabling PAGE_FORMS: drop these
-- functions/tables. After launch preserve requests and keep the public page route.
create table public.page_requests (
 id uuid primary key default gen_random_uuid(),
 account_id uuid not null references auth.users(id) on delete cascade,
 code_id uuid references public.codes(id) on delete set null,
 page_name text not null, code_name text not null,
 name text not null check (char_length(name) between 1 and 100),
 contact text not null check (char_length(contact) between 1 and 254),
 contact_kind text not null check (contact_kind in ('email','phone')),
 message text not null check (char_length(message)<=2000),
 preferred_date date, lang text not null,
 status text not null default 'new' check (status in ('new','open','done')),
 maybe_spam boolean not null default false,
 stamp text not null unique,
 created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '24 months'
);
create index page_requests_account on public.page_requests(account_id,created_at desc);
create index page_requests_expiry on public.page_requests(expires_at);
create table public.page_request_limits (
 stamp text primary key, account_id uuid not null references auth.users(id) on delete cascade,
 code_id uuid references public.codes(id) on delete cascade, sender text not null, created_at timestamptz not null default now()
);
create index page_request_limits_account on public.page_request_limits(account_id,created_at);
create index page_request_limits_code on public.page_request_limits(code_id,created_at);
create table public.page_email_confirmations (
 id uuid primary key default gen_random_uuid(), account_id uuid not null references auth.users(id) on delete cascade,
 code_id uuid not null references public.codes(id) on delete cascade, email text not null,
 created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '7 days',
 confirmed_at timestamptz, sent_at timestamptz, unique(account_id,code_id,email)
);
create table public.page_deliveries (
 request_id uuid primary key references public.page_requests(id) on delete cascade,
 status text not null default 'waiting' check(status in ('waiting','sending','sent','failed')),
 attempts integer not null default 0, next_at timestamptz not null default now(),
 error text, recipient text, sent_at timestamptz
);
create index page_deliveries_due on public.page_deliveries(status,next_at);
create table public.page_email_slots (
 id uuid primary key default gen_random_uuid(), account_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), summary boolean not null default false
);
alter table public.page_requests enable row level security;
alter table public.page_request_limits enable row level security;
alter table public.page_email_confirmations enable row level security;
alter table public.page_deliveries enable row level security;
alter table public.page_email_slots enable row level security;
revoke all on public.page_requests,public.page_request_limits,public.page_email_confirmations,public.page_deliveries,public.page_email_slots from public,anon,authenticated;
grant select,insert,update,delete on public.page_requests,public.page_request_limits,public.page_email_confirmations,public.page_deliveries,public.page_email_slots to service_role;

-- Lock the code (also locked by a transfer), and scope private settings to its current owner.
create function public.save_page_with_form(p_account uuid,p_user uuid,p_code uuid,p_version timestamptz,p_content jsonb,p_form jsonb)
returns text language plpgsql set search_path='' as $$
declare result text;
begin
 result := public.save_code_page(p_account,p_user,p_code,p_version,p_content);
 if result in ('conflict','image','denied') or result is null or p_form is null then return result; end if;
 insert into public.page_settings(code_id,account_id,form) values(p_code,p_account,p_form)
 on conflict(code_id) do update set account_id=excluded.account_id,form=excluded.form,
 booking=case when page_settings.account_id=excluded.account_id then page_settings.booking else null end;
 return result;
end $$;

-- Atomic accounting across concurrent submissions, including requests later deleted by the owner.
create function public.submit_page_request(p_account uuid,p_code uuid,p_stamp text,p_sender text,p_previous_sender text,p_data jsonb)
returns text language plpgsql set search_path='' as $$
declare rid uuid; settings jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended('page-requests:'||p_account::text,0));
 perform 1 from public.codes where id=p_code and owner_id=p_account and content_type='page' and status in ('active','archived') for update;
 if not found then return 'failed'; end if;
 select form into settings from public.page_settings where account_id=p_account and code_id=p_code;
 if settings->>'enabled' is distinct from 'true' or settings is distinct from p_data->'settings' then return 'failed'; end if;
 if exists(select 1 from public.page_request_limits where stamp=p_stamp) or exists(select 1 from public.page_requests where stamp=p_stamp) then return 'duplicate'; end if;
 if (select count(*) from public.page_request_limits where code_id=p_code and sender in (p_sender,p_previous_sender) and created_at>now()-interval '10 minutes')>=5
 or (select count(*) from public.page_request_limits where code_id=p_code and created_at>now()-interval '24 hours')>=200
 or (select count(*) from public.page_request_limits where account_id=p_account and created_at>now()-interval '24 hours')>=1000 then return 'tooMany'; end if;
 insert into public.page_request_limits(stamp,account_id,code_id,sender) values(p_stamp,p_account,p_code,p_sender);
 insert into public.page_requests(account_id,code_id,page_name,code_name,name,contact,contact_kind,message,preferred_date,lang,maybe_spam,stamp)
 values(p_account,p_code,p_data->>'pageName',p_data->>'codeName',p_data->>'name',p_data->>'contact',p_data->>'contactKind',p_data->>'message',nullif(p_data->>'preferredDate','')::date,p_data->>'lang',(p_data->>'maybeSpam')::boolean,p_stamp) returning id into rid;
 if not (p_data->>'maybeSpam')::boolean then insert into public.page_deliveries(request_id) values(rid); end if;
 return rid::text;
end $$;

-- One confirmation per address/page per seven days; cap unsolicited confirmation emails per account.
create function public.reserve_page_confirmation(p_account uuid,p_code uuid,p_email text)
returns uuid language plpgsql set search_path='' as $$
declare rid uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended('page-confirm:'||p_account::text,0));
 if not exists(select 1 from public.page_settings where account_id=p_account and code_id=p_code and form->>'sendTo'=p_email) then return null; end if;
 if (select count(*) from public.page_email_confirmations where account_id=p_account and created_at>now()-interval '24 hours')>=5 then return null; end if;
 insert into public.page_email_confirmations(account_id,code_id,email) values(p_account,p_code,p_email)
 on conflict(account_id,code_id,email) do update set id=gen_random_uuid(),created_at=now(),expires_at=now()+interval '7 days',sent_at=null
 where page_email_confirmations.confirmed_at is null and page_email_confirmations.expires_at<now()
 returning id into rid;
 return rid;
end $$;

create function public.claim_page_delivery(p_request uuid)
returns boolean language plpgsql set search_path='' as $$
begin
 update public.page_deliveries set status='sending',attempts=attempts+1,next_at=now()+interval '10 minutes'
 where request_id=p_request and status in ('waiting','sending') and next_at<=now() and attempts<5;
 return found;
end $$;
create function public.reserve_page_email_slot(p_account uuid,p_summary boolean)
returns boolean language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('page-mail:'||p_account::text,0));
 if p_summary then
  if exists(select 1 from public.page_email_slots where account_id=p_account and summary and created_at>now()-interval '1 hour') then return false; end if;
 else
  if (select count(*) from public.page_email_slots where account_id=p_account and not summary and created_at>now()-interval '1 hour')>=50 then return false; end if;
 end if;
 insert into public.page_email_slots(account_id,summary) values(p_account,p_summary);
 return true;
end $$;
revoke all on function public.save_page_with_form(uuid,uuid,uuid,timestamptz,jsonb,jsonb),public.submit_page_request(uuid,uuid,text,text,text,jsonb),public.reserve_page_confirmation(uuid,uuid,text),public.claim_page_delivery(uuid),public.reserve_page_email_slot(uuid,boolean) from public,anon,authenticated;
grant execute on function public.save_page_with_form(uuid,uuid,uuid,timestamptz,jsonb,jsonb),public.submit_page_request(uuid,uuid,text,text,text,jsonb),public.reserve_page_confirmation(uuid,uuid,text),public.claim_page_delivery(uuid),public.reserve_page_email_slot(uuid,boolean) to service_role;
