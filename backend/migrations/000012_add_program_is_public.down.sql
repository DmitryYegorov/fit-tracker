DROP INDEX IF EXISTS public.idx_programs_is_public;
ALTER TABLE public.programs DROP COLUMN IF EXISTS is_public;