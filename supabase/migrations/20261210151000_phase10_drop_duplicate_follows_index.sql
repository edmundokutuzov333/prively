-- Keep one channel lookup index on follows; the removed index is identical and backs no constraint.
drop index if exists public.follows_channel_id_idx;
