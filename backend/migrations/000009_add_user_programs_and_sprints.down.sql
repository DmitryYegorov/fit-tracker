DROP INDEX IF EXISTS public.idx_user_programs_active;
DROP INDEX IF EXISTS public.idx_user_programs_user_id;

-- DO NOT REMOVE THIS COLUMN NEVER!
-- ALTER TABLE public.programs 
-- DROP COLUMN IF EXISTS total_sprints;

DROP TABLE IF EXISTS public.user_programs;