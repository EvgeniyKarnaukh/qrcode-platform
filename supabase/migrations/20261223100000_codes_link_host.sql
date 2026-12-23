-- L-13: a code can carry the customer's own domain in its printed address (ADR 0015).
-- link_host: the address the QR picture and dashboard show now; null = ltqr.net.
-- past_link_hosts: addresses it was given before. Pictures with them may be printed, so
-- they keep opening, also after the code moves to another account.
-- ltqr.net/<slug> always works, whatever these columns hold.
-- Rollback: drop the function, trigger, trigger function and both columns.
alter table public.codes
  add column link_host text check (link_host ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$' and char_length(link_host) <= 100),
  add column past_link_hosts text[] not null default '{}';

create index codes_link_host_idx on public.codes (link_host) where link_host is not null;
create index codes_past_link_hosts_idx on public.codes using gin (past_link_hosts) where past_link_hosts <> '{}';

create function public.codes_keep_past_link_host() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.link_host is not null and new.link_host is distinct from old.link_host
     and not (old.link_host = any(new.past_link_hosts)) then
    new.past_link_hosts := new.past_link_hosts || old.link_host;
  end if;
  return new;
end;
$$;
create trigger codes_keep_past_link_host before update of link_host on public.codes
  for each row execute function public.codes_keep_past_link_host();

-- When a customer disconnects a domain, codes stop answering on it, so a later owner of the
-- same domain name never serves someone else's codes. Returns the changed codes.
create function public.forget_link_host(p_host text) returns setof uuid
language sql security invoker set search_path = '' as $$
  update public.codes set past_link_hosts = array_remove(past_link_hosts, p_host)
  where past_link_hosts @> array[p_host] returning id;
$$;
revoke all on function public.forget_link_host(text) from public, anon, authenticated;
grant execute on function public.forget_link_host(text) to service_role;
