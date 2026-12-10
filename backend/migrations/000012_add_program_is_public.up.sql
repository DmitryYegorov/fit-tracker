-- Flag to indicate can this program be shared between users
ALTER TABLE public.programs 
ADD COLUMN is_public boolean DEFAULT false NOT NULL;

CREATE INDEX idx_programs_is_public ON public.programs(is_public) WHERE is_public = true AND deleted_at IS NULL;