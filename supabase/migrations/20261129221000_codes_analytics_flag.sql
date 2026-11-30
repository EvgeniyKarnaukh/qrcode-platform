-- codes: per-code "count scans" switch (codex: minimal data, owner decides).
-- Off means the edge never queues a scan for this code and the database refuses to count one.

alter table public.codes add column analytics_enabled boolean not null default true;
