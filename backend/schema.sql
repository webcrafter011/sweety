CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  digest text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days'
);

CREATE TABLE IF NOT EXISTS readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  day date NOT NULL,
  slot smallint NOT NULL CHECK (slot BETWEEN 0 AND 3),
  value smallint NOT NULL CHECK (value BETWEEN 40 AND 600),
  UNIQUE (user_id, day, slot)
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'patient'
  CHECK (role IN ('patient', 'doctor'));

CREATE TABLE IF NOT EXISTS assignments (
  patient_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (patient_id, doctor_id),
  CHECK (patient_id <> doctor_id)
);
CREATE INDEX IF NOT EXISTS doctor_assignments ON assignments (doctor_id);
