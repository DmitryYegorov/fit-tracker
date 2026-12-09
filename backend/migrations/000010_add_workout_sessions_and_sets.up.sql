CREATE TABLE public.workout_sessions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL,
    program_day_id uuid REFERENCES public.program_days(id) ON DELETE SET NULL,
    started_at timestamptz DEFAULT now() NOT NULL,
    finished_at timestamptz NULL,
    notes text NULL
);

CREATE TABLE public.workout_sets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id uuid NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
    exercise_id uuid NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
    set_number int4 NOT NULL,
    weight float8 NULL,
    reps int4 NOT NULL,
    rest_time_seconds int4 DEFAULT 60,
    completed_at timestamptz DEFAULT now()
);

CREATE INDEX idx_workout_sessions_user_id ON public.workout_sessions(user_id);
CREATE INDEX idx_workout_sessions_finished ON public.workout_sessions(finished_at);
CREATE INDEX idx_workout_sets_session_id ON public.workout_sets(session_id);