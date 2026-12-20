-- safety: unsafe-link checks, abuse reports, moderation log.
-- A code is paused only by setting codes.status = 'blocked' (ADR 0003: abuse is the one
-- exception for a paid code). Every pause and restore is written to moderation_actions.
-- Rollback: drop the three tables and two types below; codes are untouched.

create type public.link_verdict as enum ('safe', 'unsafe', 'error', 'skipped');

create table public.link_checks (
  id bigint generated always as identity primary key,
  code_id uuid references public.codes (id) on delete cascade,
  url text not null check (char_length(url) <= 2048),
  verdict public.link_verdict not null,
  threats text[] not null default '{}',
  provider text not null,
  context text not null check (context in ('create', 'edit', 'bulk', 'recheck', 'report')),
  checked_at timestamptz not null default now()
);
create index link_checks_code_idx on public.link_checks (code_id, checked_at desc);
alter table public.link_checks enable row level security;

create type public.report_status as enum ('open', 'actioned', 'dismissed');

create table public.abuse_reports (
  id uuid primary key default gen_random_uuid(),
  code_id uuid references public.codes (id) on delete set null,
  slug text not null check (char_length(slug) <= 48),
  category text not null check (category in ('phishing', 'malware', 'scam', 'illegal', 'other')),
  details text check (char_length(details) <= 2000),
  reporter_email text check (char_length(reporter_email) <= 254),
  ip_hash text,
  status public.report_status not null default 'open',
  -- Promise to reporters: every report gets a decision within 24 hours.
  due_at timestamptz not null default (now() + interval '24 hours'),
  handled_by uuid references auth.users (id) on delete set null,
  handled_at timestamptz,
  resolution_note text check (char_length(resolution_note) <= 2000),
  created_at timestamptz not null default now()
);
create index abuse_reports_open_idx on public.abuse_reports (due_at) where status = 'open';
create index abuse_reports_ip_idx on public.abuse_reports (ip_hash, created_at desc);
alter table public.abuse_reports enable row level security;

create table public.moderation_actions (
  id bigint generated always as identity primary key,
  code_id uuid not null references public.codes (id) on delete cascade,
  action text not null check (action in ('pause', 'restore')),
  reason text not null check (reason in ('report', 'link_check', 'manual')),
  -- Status the code had before a pause, so restore puts it back exactly (active or archived).
  previous_status public.code_status,
  report_id uuid references public.abuse_reports (id) on delete set null,
  actor_id uuid references auth.users (id) on delete set null,
  note text check (char_length(note) <= 2000),
  created_at timestamptz not null default now()
);
create index moderation_actions_code_idx on public.moderation_actions (code_id, created_at desc);
alter table public.moderation_actions enable row level security;
