CREATE TABLE public.user_stats (
    user_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    total_workouts int4 DEFAULT 0 NOT NULL,
    total_volume float8 DEFAULT 0 NOT NULL,
    total_sets int4 DEFAULT 0 NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL
);