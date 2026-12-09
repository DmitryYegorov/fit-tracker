CREATE TABLE IF NOT EXISTS exercises (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  created_by  UUID         REFERENCES users(id) ON DELETE SET NULL,
  muscle_group VARCHAR(255),
  equipment    VARCHAR(255)
);