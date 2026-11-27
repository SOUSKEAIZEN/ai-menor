CREATE TABLE IF NOT EXISTS student_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  student_code VARCHAR(32) NOT NULL UNIQUE,
  course VARCHAR(80) NOT NULL DEFAULT 'B.Tech',
  branch VARCHAR(120) NOT NULL DEFAULT 'Computer Science & Engineering',
  current_semester INTEGER NOT NULL CHECK (current_semester BETWEEN 1 AND 6),
  academic_year VARCHAR(32) NOT NULL,
  enrollment_status VARCHAR(32) NOT NULL DEFAULT 'Enrolled',
  phone VARCHAR(32),
  hostel_room VARCHAR(80),
  overall_cgpa NUMERIC(4, 2) NOT NULL DEFAULT 0.00 CHECK (overall_cgpa >= 0 AND overall_cgpa <= 10),
  overall_attendance NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (overall_attendance >= 0 AND overall_attendance <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mentor_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_code VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  department VARCHAR(120) NOT NULL,
  expertise TEXT[] NOT NULL DEFAULT '{}',
  availability VARCHAR(160) NOT NULL,
  office_location VARCHAR(160),
  rating NUMERIC(3, 2) NOT NULL DEFAULT 4.90 CHECK (rating >= 0 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_code VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  department VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
