-- codes: keeps the edge copy (Cloudflare KV) honest. See docs/adr/0006-edge-sync-reliability.md.
-- Only the server (service role) touches these tables, so RLS is on with no policies.

-- A KV write that still failed after the inline retries. Drained every 10 minutes.
create table public.code_edge_sync_queue (
  slug text primary key references public.codes (slug) on delete cascade,
  attempts integer not null default 0,
  last_error text,
  next_attempt_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger code_edge_sync_queue_touch before update on public.code_edge_sync_queue
  for each row execute function public.touch_updated_at();

alter table public.code_edge_sync_queue enable row level security;

-- One row per retry drain or daily reconciliation, for /api/health and audits.
create table public.code_edge_sync_runs (
  id bigint generated always as identity primary key,
  job text not null check (job in ('retry', 'reconcile')),
  ok boolean not null,
  checked integer not null default 0,
  repaired integer not null default 0,
  failed integer not null default 0,
  orphans integer not null default 0,
  detail text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index code_edge_sync_runs_job_idx on public.code_edge_sync_runs (job, started_at desc);

alter table public.code_edge_sync_runs enable row level security;

-- Rollback: drop table public.code_edge_sync_runs; drop table public.code_edge_sync_queue;
