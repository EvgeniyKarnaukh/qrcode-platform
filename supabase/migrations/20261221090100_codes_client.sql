-- codes: optional client of a code (agency client workspaces, ADR 0010).
-- Only a label for grouping and reports: it never changes where a code leads, and removing
-- a client leaves its codes in the account, working (ADR 0003).
-- Team members who joined the account can read its codes too.
-- Rollback: drop policy "team reads account codes" on public.codes;
-- alter table public.codes drop column client_id.

alter table public.codes
  add column client_id uuid references public.clients (id) on delete set null;

create index codes_owner_client_idx on public.codes (owner_id, client_id) where owner_id is not null;

create policy "team reads account codes" on public.codes
  for select to authenticated
  using (status <> 'pending_payment' and owner_id is not null and public.is_team_member(owner_id));
