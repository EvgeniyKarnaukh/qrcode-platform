-- codes: optional client of a code (agency client workspaces, ADR 0010).
-- Only a label for grouping and reports: it never changes where a code leads, and removing
-- a client leaves its codes in the account, working (ADR 0003).
-- Team members read the account's codes only through the server (modules/workspaces checks
-- role, plan and seats there), so no new read policy on codes.
-- Rollback: alter table public.codes drop column client_id.

alter table public.codes
  add column client_id uuid references public.clients (id) on delete set null;

create index codes_owner_client_idx on public.codes (owner_id, client_id) where owner_id is not null;
