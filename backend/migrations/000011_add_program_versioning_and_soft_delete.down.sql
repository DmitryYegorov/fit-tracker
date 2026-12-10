DROP INDEX IF EXISTS public.idx_programs_not_deleted;
DROP INDEX IF EXISTS public.idx_programs_parent_latest;

ALTER TABLE public.programs 
DROP COLUMN IF EXISTS deleted_at,
DROP COLUMN IF EXISTS is_latest,
DROP COLUMN IF EXISTS version,
DROP COLUMN IF EXISTS parent_id;