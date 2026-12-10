-- add columns for versioning and soft deleting
ALTER TABLE public.programs 
ADD COLUMN parent_id uuid REFERENCES public.programs(id) ON DELETE SET NULL,
ADD COLUMN version int4 DEFAULT 1 NOT NULL,
ADD COLUMN is_latest boolean DEFAULT true NOT NULL,
ADD COLUMN deleted_at timestamptz NULL;

-- index for fast searching of the program version
CREATE INDEX idx_programs_parent_latest ON public.programs(parent_id, is_latest);

-- index for searching alive programs
CREATE INDEX idx_programs_not_deleted ON public.programs(id) WHERE deleted_at IS NULL;