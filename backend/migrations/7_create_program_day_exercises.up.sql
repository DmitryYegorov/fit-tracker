CREATE TABLE IF NOT EXISTS program_day_exercises (
  id          UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  day_id      UUID NOT NULL REFERENCES program_days(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  sets_min    INT  NOT NULL,
  sets_max    INT,
  reps_min    INT  NOT NULL,
  reps_max    INT
);