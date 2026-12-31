-- Rollback before enabling: drop the functions below, then page_bookings, booking_limits,
-- calendar_oauth_states, calendar_connections. Keep shared btree_gist; after launch disable keys instead.
create extension if not exists btree_gist with schema extensions;
create table public.calendar_connections (
 id uuid primary key default gen_random_uuid(), account_id uuid not null references auth.users(id) on delete cascade,
 provider text not null check(provider in ('google','microsoft')), status text not null default 'on' check(status in ('on','broken','disconnected')),
 secret text, settings jsonb, lock_token uuid, lock_until timestamptz, notice_at timestamptz,
 created_at timestamptz not null default now(), check((status='disconnected' and secret is null) or (status<>'disconnected' and secret is not null))
);
create unique index calendar_one_account on public.calendar_connections(account_id) where status<>'disconnected';
create table public.calendar_oauth_states (
 state_hash text primary key, cookie_hash text not null, verifier text not null,
 user_id uuid not null references auth.users(id) on delete cascade, account_id uuid not null references auth.users(id) on delete cascade,
 provider text not null check(provider in ('google','microsoft')), expires_at timestamptz not null default now()+interval '10 minutes'
);
create table public.page_bookings (
 id uuid primary key, account_id uuid not null references auth.users(id) on delete cascade,
 code_id uuid references public.codes(id) on delete set null, connection_id uuid not null references public.calendar_connections(id) on delete cascade,
 calendar_id text not null, calendar_key text not null, service jsonb not null, page_name text not null, place text not null, time_zone text not null,
 starts_at timestamptz not null, ends_at timestamptz not null, during tstzrange not null,
 name text not null check(char_length(name) between 1 and 100), email text not null check(char_length(email) between 1 and 254),
 status text not null default 'held' check(status in ('held','booked','cancelled')), event_id text, cancel_hash text not null unique,
 lang text not null, created_at timestamptz not null default now(), visitor_sent_at timestamptz, owner_sent_at timestamptz,
 check(ends_at>starts_at),check(lower(during)=starts_at and upper(during)>=ends_at and lower_inc(during) and not upper_inc(during)),
 check(status<>'booked' or event_id is not null),
 exclude using gist(calendar_key with =,during with &&) where(status in ('held','booked'))
);
create index page_bookings_account on public.page_bookings(account_id,starts_at);
create index page_bookings_cleanup on public.page_bookings(status,created_at);
create table public.booking_limits (
 stamp text primary key, account_id uuid not null references auth.users(id) on delete cascade, code_id uuid not null references public.codes(id) on delete cascade,
 sender text not null, kind text not null check(kind in ('slots','book')), created_at timestamptz not null default now()
);
create index booking_limits_sender on public.booking_limits(sender,kind,created_at);
alter table public.calendar_connections enable row level security;
alter table public.calendar_oauth_states enable row level security;
alter table public.page_bookings enable row level security;
alter table public.booking_limits enable row level security;
revoke all on public.calendar_connections,public.calendar_oauth_states,public.page_bookings,public.booking_limits from public,anon,authenticated;
grant select,insert,update,delete on public.calendar_connections,public.calendar_oauth_states,public.page_bookings,public.booking_limits to service_role;
create function public.lock_calendar(p_id uuid,p_token uuid) returns boolean language plpgsql set search_path='' as $$
begin
 update public.calendar_connections set lock_token=p_token,lock_until=now()+interval '90 seconds' where id=p_id and status<>'disconnected' and (lock_until is null or lock_until<now());
 return found;
end $$;
create function public.unlock_calendar(p_id uuid,p_token uuid) returns void language sql set search_path='' as $$
 update public.calendar_connections set lock_token=null,lock_until=null where id=p_id and lock_token=p_token;
$$;
create function public.calendar_slot_limit(p_account uuid,p_code uuid,p_sender text,p_previous_sender text,p_stamp text) returns boolean language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('booking-slots:'||p_sender,0));
 if (select count(*) from public.booking_limits where kind='slots' and sender in (p_sender,p_previous_sender) and created_at>now()-interval '1 minute')>=30 then return false; end if;
 insert into public.booking_limits(stamp,account_id,code_id,sender,kind) values(p_stamp,p_account,p_code,p_sender,'slots');return true;
end $$;
create function public.hold_page_booking(p_account uuid,p_code uuid,p_connection uuid,p_lock uuid,p_id uuid,p_stamp text,p_sender text,p_previous_sender text,p_settings jsonb,p_data jsonb)
returns text language plpgsql set search_path='' as $$
declare begin_at timestamptz; end_at timestamptz; cfg jsonb; provider_name text;
begin
 perform pg_advisory_xact_lock(hashtextextended('bookings:'||p_account::text,0));
 perform 1 from public.codes where id=p_code and owner_id=p_account and content_type='page' and status in ('active','archived') for update;
 if not found then return 'failed'; end if;
 if not exists(select 1 from public.page_settings where account_id=p_account and code_id=p_code and booking=p_settings and booking->>'enabled'='true' and booking->>'mode'='calendar') then return 'failed'; end if;
 select settings,provider into cfg,provider_name from public.calendar_connections where id=p_connection and account_id=p_account and status='on' and lock_token=p_lock and lock_until>now();
 if cfg is null or cfg->>'calendarId' is distinct from p_data->>'calendarId' then return 'failed'; end if;
 if exists(select 1 from public.booking_limits where stamp=p_stamp) then return 'failed'; end if;
 if (select count(*) from public.booking_limits where kind='book' and code_id=p_code and sender in (p_sender,p_previous_sender) and created_at>now()-interval '10 minutes')>=5
 or (select count(*) from public.booking_limits where kind='book' and code_id=p_code and created_at>now()-interval '24 hours')>=200
 or (select count(*) from public.booking_limits where kind='book' and account_id=p_account and created_at>now()-interval '24 hours')>=1000
 or (select count(*) from public.page_bookings where code_id=p_code and email=p_data->>'email' and status in ('held','booked') and starts_at>now())>=3 then return 'tooMany'; end if;
 begin_at:=(p_data->>'start')::timestamptz;end_at:=(p_data->>'end')::timestamptz;
 if begin_at<=now() or end_at<=begin_at then return 'failed'; end if;
 insert into public.booking_limits(stamp,account_id,code_id,sender,kind) values(p_stamp,p_account,p_code,p_sender,'book');
 begin
 insert into public.page_bookings(id,account_id,code_id,connection_id,calendar_id,calendar_key,service,page_name,place,time_zone,starts_at,ends_at,during,name,email,cancel_hash,lang)
 values(p_id,p_account,p_code,p_connection,p_data->>'calendarId',md5(provider_name||':'||(p_data->>'calendarId')),p_data->'service',p_data->>'pageName',p_data->>'place',p_data->>'zone',begin_at,end_at,tstzrange(begin_at,end_at+make_interval(mins=>(cfg->>'breakMinutes')::int),'[)'),p_data->>'name',p_data->>'email',p_data->>'hash',p_data->>'lang');
 exception when exclusion_violation then return 'taken'; end;
 return 'held';
end $$;
create function public.book_page_booking(p_id uuid,p_connection uuid,p_lock uuid,p_event text) returns boolean language plpgsql set search_path='' as $$
begin
 if not exists(select 1 from public.calendar_connections where id=p_connection and lock_token=p_lock and lock_until>now() and status='on') then return false; end if;
 update public.page_bookings set status='booked',event_id=p_event where id=p_id and connection_id=p_connection and status='held';return found;
end $$;
create function public.calendar_can_disconnect(p_id uuid,p_lock uuid) returns boolean language sql set search_path='' as $$
 select exists(select 1 from public.calendar_connections where id=p_id and lock_token=p_lock) and not exists(select 1 from public.page_bookings where connection_id=p_id and status='held');
$$;
revoke all on function public.lock_calendar(uuid,uuid),public.unlock_calendar(uuid,uuid),public.calendar_slot_limit(uuid,uuid,text,text,text),public.hold_page_booking(uuid,uuid,uuid,uuid,uuid,text,text,text,jsonb,jsonb),public.book_page_booking(uuid,uuid,uuid,text),public.calendar_can_disconnect(uuid,uuid) from public,anon,authenticated;
grant execute on function public.lock_calendar(uuid,uuid),public.unlock_calendar(uuid,uuid),public.calendar_slot_limit(uuid,uuid,text,text,text),public.hold_page_booking(uuid,uuid,uuid,uuid,uuid,text,text,text,jsonb,jsonb),public.book_page_booking(uuid,uuid,uuid,text),public.calendar_can_disconnect(uuid,uuid) to service_role;
