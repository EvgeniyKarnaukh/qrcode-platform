-- workspaces: team members and clients of a Business/Agency account, and code transfers
-- between accounts. See docs/adr/0010-workspaces.md.
-- An account is the paying user (auth.users.id); it owns codes, credits and the subscription.
-- Nothing here can stop a code: removing a member, a client or the subscription only takes
-- tools away (ADR 0003). Codes keep owner_id; a transfer changes it through modules/codes.
-- All writes go through the server (service role) after it checks the signed-in user's role,
-- so these tables have read policies only.
-- Rollback: drop table public.code_transfers, public.clients, public.team_members;
-- drop function public.is_team_member.

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users (id) on delete cascade,
  -- Null until the invite is accepted.
  user_id uuid references auth.users (id) on delete cascade,
  email text not null check (email = lower(email) and char_length(email) <= 254),
  role text not null check (role in ('admin', 'editor', 'viewer')),
  -- SHA-256 of the link token; cleared once accepted so the link cannot be used twice.
  invite_token_hash text unique,
  invite_expires_at timestamptz,
  invited_by uuid references auth.users (id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is null or user_id <> account_id),
  check ((accepted_at is null) = (user_id is null))
);

create unique index team_members_account_email_idx on public.team_members (account_id, email);
create unique index team_members_account_user_idx on public.team_members (account_id, user_id) where user_id is not null;
create index team_members_user_idx on public.team_members (user_id) where user_id is not null;

create trigger team_members_touch before update on public.team_members
  for each row execute function public.touch_updated_at();

alter table public.team_members enable row level security;

-- Owners see their team; a member sees their own membership rows.
create policy "owners read their team" on public.team_members
  for select to authenticated
  using ((select auth.uid()) = account_id or (select auth.uid()) = user_id);

-- True when the signed-in user has joined this account's team. Security definer so RLS
-- policies on other tables can ask it without exposing team_members.
create function public.is_team_member(p_account uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.team_members m
    where m.account_id = p_account and m.user_id = (select auth.uid()) and m.accepted_at is not null
  );
$$;
revoke all on function public.is_team_member(uuid) from public;
grant execute on function public.is_team_member(uuid) to authenticated;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  contact_email text check (contact_email is null or char_length(contact_email) <= 254),
  -- Archived clients keep their codes (and the codes keep working); they only leave the list.
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index clients_account_idx on public.clients (account_id);

create trigger clients_touch before update on public.clients
  for each row execute function public.touch_updated_at();

alter table public.clients enable row level security;

create policy "account and team read clients" on public.clients
  for select to authenticated
  using ((select auth.uid()) = account_id or public.is_team_member(account_id));

-- An offer to give one code to another account for good. Accepted by the person who signs
-- in with to_email; then modules/codes changes the code's owner and updates the edge.
create table public.code_transfers (
  id uuid primary key default gen_random_uuid(),
  code_id uuid not null references public.codes (id) on delete cascade,
  from_account_id uuid references auth.users (id) on delete set null,
  to_email text not null check (to_email = lower(to_email) and char_length(to_email) <= 254),
  token_hash text not null unique,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'canceled')),
  expires_at timestamptz not null,
  accepted_by uuid references auth.users (id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- At most one open offer per code.
create unique index code_transfers_open_idx on public.code_transfers (code_id) where status = 'pending';
create index code_transfers_from_idx on public.code_transfers (from_account_id);

create trigger code_transfers_touch before update on public.code_transfers
  for each row execute function public.touch_updated_at();

alter table public.code_transfers enable row level security;

create policy "senders read their transfers" on public.code_transfers
  for select to authenticated
  using ((select auth.uid()) = from_account_id or (select auth.uid()) = accepted_by);
