CREATE TABLE public.user_programs (
    user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
    program_id uuid REFERENCES public.programs(id) ON DELETE CASCADE,
    is_active bool DEFAULT false NOT NULL,
    current_sprint int4 DEFAULT 1 NOT NULL,
    current_day_number int4 DEFAULT 1 NOT NULL,
    assigned_at timestamptz DEFAULT now(),
    PRIMARY KEY (user_id, program_id)
);

ALTER TABLE public.programs 
ADD COLUMN total_sprints int4 DEFAULT 4 NOT NULL;

CREATE INDEX idx_user_programs_user_id ON public.user_programs(user_id);
CREATE INDEX idx_user_programs_active ON public.user_programs(user_id) WHERE is_active = true;