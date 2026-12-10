-- Preserve the follow-count index required by the Phase 12 discovery contract.
-- Remove the identically defined legacy index to keep one btree on channel_id.
create index if not exists follows_channel_id_idx on public.follows(channel_id);
drop index if exists public.follows_channel_idx;
