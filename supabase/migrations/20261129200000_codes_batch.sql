-- codes: codes made together (bulk create, CSV import) share a batch id,
-- so the owner can download that batch as one ZIP. Nullable: single codes have none.
-- batch_position keeps the order of the pasted list or CSV rows (1, 2, 3 …).
-- Rollback: drop index codes_batch_idx; alter table public.codes drop column batch_position, drop column batch_id;

alter table public.codes add column batch_id uuid;
alter table public.codes add column batch_position integer check (batch_position > 0);

create index codes_batch_idx on public.codes (owner_id, batch_id) where batch_id is not null;
