-- 3_fix_users_id_uuid.down.sql
ALTER TABLE users
    ALTER COLUMN id DROP DEFAULT;