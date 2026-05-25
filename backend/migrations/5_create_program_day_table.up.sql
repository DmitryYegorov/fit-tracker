CREATE TABLE IF NOT EXISTS program_days (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id  UUID         REFERENCES programs(id) ON DELETE CASCADE,
  day_number  INTEGER      NOT NULL,
  notes       TEXT
);