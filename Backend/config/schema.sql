-- Enable case-insensitive text for email uniqueness
CREATE EXTENSION IF NOT EXISTS citext;

-- Role enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('user', 'admin');
  END IF;
END
$$;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id     UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(), -- Safe ID to expose in APIs/JWTs (use uuidv7() if on PG 18+)
  name          TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 80),
  email         CITEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, -- Store bcrypt/argon2 hash here; never return in SELECT * API responses
  role          user_role NOT NULL DEFAULT 'user',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ -- Optional soft-delete timestamp
);

-- Fast lookups for active users by email
CREATE INDEX IF NOT EXISTS idx_users_active_email
  ON users (email)
  WHERE deleted_at IS NULL;

-- Auto-update updated_at on row modification
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
