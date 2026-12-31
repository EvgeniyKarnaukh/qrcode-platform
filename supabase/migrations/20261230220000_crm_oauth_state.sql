-- Rollback with CRM providers disabled: drop the functions below and connection_oauth_states.
-- Existing encrypted CRM connections may be preserved; no change to public pages or codes.
create table public.connection_oauth_states (
 state_hash text primary key,
 cookie_hash text not null,
 user_id uuid not null references auth.users(id) on delete cascade,
 account_id uuid not null references auth.users(id) on delete cascade,
 service text not null check (service in ('hubspot','pipedrive','zoho')),
 verifier text not null,
 expires_at timestamptz not null default now()+interval '10 minutes'
);
alter table public.connection_oauth_states enable row level security;
revoke all on public.connection_oauth_states from public,anon,authenticated;
grant select,insert,delete on public.connection_oauth_states to service_role;
-- A conditional database lease serializes network work across server instances.
-- Use a random fencing token and only release/write while we still own the lease.
create function public.lock_crm_connection(p_id uuid,p_token uuid) returns boolean language plpgsql set search_path='' as $$
begin
 update public.connections set config=config||jsonb_build_object('lock',p_token,'lock_until',now()+interval '90 seconds')
 where id=p_id and service<>'webhook'
 and (config->>'lock_until' is null or (config->>'lock_until')::timestamptz<now());
 return found;
end $$;
create function public.unlock_crm_connection(p_id uuid,p_token uuid) returns void language sql set search_path='' as $$
 update public.connections set config=config-'lock'-'lock_until' where id=p_id and config->>'lock'=p_token::text;
$$;
revoke all on function public.lock_crm_connection(uuid,uuid),public.unlock_crm_connection(uuid,uuid) from public,anon,authenticated;
grant execute on function public.lock_crm_connection(uuid,uuid),public.unlock_crm_connection(uuid,uuid) to service_role;
