-- 3_fix_users_id_uuid.up.sql
ALTER TABLE users
    ALTER COLUMN id SET DEFAULT gen_random_uuid();