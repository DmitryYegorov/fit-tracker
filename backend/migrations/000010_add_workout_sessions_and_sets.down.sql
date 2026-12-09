DROP INDEX IF EXISTS public.idx_workout_sets_session_id;
DROP INDEX IF EXISTS public.idx_workout_sessions_finished;
DROP INDEX IF EXISTS public.idx_workout_sessions_user_id;

DROP TABLE IF EXISTS public.workout_sets;
DROP TABLE IF EXISTS public.workout_sessions;