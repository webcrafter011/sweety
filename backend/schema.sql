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

ALTER TABLE users ADD COLUMN IF NOT EXISTS report_version uuid NOT NULL DEFAULT gen_random_uuid();

CREATE OR REPLACE FUNCTION refresh_report_version() RETURNS trigger AS $$
BEGIN
  UPDATE users SET report_version = gen_random_uuid() WHERE id = COALESCE(NEW.user_id, OLD.user_id);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER reading_changed
AFTER INSERT OR UPDATE OR DELETE ON readings
FOR EACH ROW EXECUTE FUNCTION refresh_report_version();
