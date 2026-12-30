-- Rollback before enabling CONNECTIONS_KEY: drop the new trigger, functions and tables.
-- After launch keep encrypted connection settings/deliveries and turn the key/feature off.
create table public.connections (
 id uuid primary key default gen_random_uuid(),
 account_id uuid not null references auth.users(id) on delete cascade,
 service text not null, name text not null,
 status text not null default 'on' check(status in ('on','paused','broken')),
 config jsonb not null default '{}', secret text not null,
 last_ok_at timestamptz, last_error text, last_notice_at timestamptz,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create index connections_account on public.connections(account_id);
create unique index connections_one_per_service on public.connections(account_id,service) where service<>'webhook';
-- C-40 already owns page_deliveries (email); keep its table and queue unchanged.
create table public.page_connection_deliveries (
 request_id uuid references public.page_requests(id) on delete cascade,
 connection_id uuid references public.connections(id) on delete cascade,
 slug text, status text not null default 'waiting' check(status in ('waiting','sent','failed')),
 attempts integer not null default 0, next_at timestamptz not null default now(),
 error text, primary key(request_id,connection_id)
);
create index page_connection_deliveries_due on public.page_connection_deliveries(status,next_at);
alter table public.connections enable row level security;
alter table public.page_connection_deliveries enable row level security;
revoke all on public.connections,public.page_connection_deliveries from public,anon,authenticated;
grant select,insert,update,delete on public.connections,public.page_connection_deliveries to service_role;
create function public.save_connection(p_account uuid,p_user uuid,p_id uuid,p_secret text,p_name text)
returns boolean language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('connections:'||p_account::text,0));
 if (select count(*) from public.connections where account_id=p_account and service='webhook')>=3 then return false; end if;
 insert into public.connections(id,account_id,service,name,secret,created_by) values(p_id,p_account,'webhook',p_name,p_secret,p_user);
 return true;
end $$;
create function public.enqueue_connection_deliveries() returns trigger language plpgsql set search_path='' as $$
begin
 if not new.maybe_spam then
  insert into public.page_connection_deliveries(request_id,connection_id,slug)
  select new.id,c.id,(select slug from public.codes where id=new.code_id) from public.connections c where c.account_id=new.account_id;
 end if;
 return new;
end $$;
create trigger enqueue_connection_deliveries after insert on public.page_requests for each row execute function public.enqueue_connection_deliveries();
create function public.claim_connection_delivery(p_request uuid,p_connection uuid)
returns integer language plpgsql set search_path='' as $$
declare n integer;
begin
 update public.page_connection_deliveries d set attempts=attempts+1,next_at=now()+interval '10 minutes'
 where d.request_id=p_request and d.connection_id=p_connection and d.status='waiting' and d.attempts<5 and d.next_at<=now()
 and exists(select 1 from public.connections c join public.page_requests r on r.account_id=c.account_id where c.id=p_connection and c.status='on' and r.id=p_request)
 returning attempts into n;
 return n;
end $$;
create function public.reserve_connection_notice(p_id uuid) returns boolean language plpgsql set search_path='' as $$
begin
 update public.connections set last_notice_at=now() where id=p_id and (last_notice_at is null or last_notice_at<now()-interval '24 hours');
 return found;
end $$;
create function public.save_page_with_booking(p_account uuid,p_user uuid,p_code uuid,p_version timestamptz,p_content jsonb,p_form jsonb,p_booking jsonb)
returns text language plpgsql set search_path='' as $$
declare result text;
begin
 result := public.save_page_with_form(p_account,p_user,p_code,p_version,p_content,p_form);
 if result in ('conflict','image','denied') or result is null or p_booking is null then return result; end if;
 insert into public.page_settings(code_id,account_id,booking) values(p_code,p_account,p_booking)
 on conflict(code_id) do update set account_id=excluded.account_id,booking=excluded.booking,
 form=case when page_settings.account_id=excluded.account_id then page_settings.form else null end;
 return result;
end $$;
revoke all on function public.save_connection(uuid,uuid,uuid,text,text),public.enqueue_connection_deliveries(),public.claim_connection_delivery(uuid,uuid),public.reserve_connection_notice(uuid),public.save_page_with_booking(uuid,uuid,uuid,timestamptz,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.save_connection(uuid,uuid,uuid,text,text),public.claim_connection_delivery(uuid,uuid),public.reserve_connection_notice(uuid),public.save_page_with_booking(uuid,uuid,uuid,timestamptz,jsonb,jsonb,jsonb) to service_role;
