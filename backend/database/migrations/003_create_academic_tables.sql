CREATE TABLE IF NOT EXISTS academic_semesters (
  id SERIAL PRIMARY KEY,
  semester_number INTEGER NOT NULL UNIQUE CHECK (semester_number BETWEEN 1 AND 6),
  name VARCHAR(40) NOT NULL,
  academic_term VARCHAR(40) NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subjects (
  id SERIAL PRIMARY KEY,
  semester_id INTEGER NOT NULL REFERENCES academic_semesters(id) ON DELETE CASCADE,
  code VARCHAR(24) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  credits INTEGER NOT NULL CHECK (credits > 0),
  max_marks INTEGER NOT NULL DEFAULT 100 CHECK (max_marks > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_subjects (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  semester_id INTEGER NOT NULL REFERENCES academic_semesters(id) ON DELETE CASCADE,
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  status VARCHAR(24) NOT NULL CHECK (status IN ('Strong', 'Average', 'Needs Attention')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, subject_id)
);

CREATE TABLE IF NOT EXISTS academic_results (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  semester_id INTEGER NOT NULL REFERENCES academic_semesters(id) ON DELETE CASCADE,
  internal_marks NUMERIC(5, 2) NOT NULL CHECK (internal_marks >= 0 AND internal_marks <= 40),
  external_marks NUMERIC(5, 2) NOT NULL CHECK (external_marks >= 0 AND external_marks <= 60),
  total_marks NUMERIC(5, 2) NOT NULL CHECK (total_marks >= 0 AND total_marks <= 100),
  grade_letter VARCHAR(4) NOT NULL,
  grade_points NUMERIC(4, 2) NOT NULL CHECK (grade_points >= 0 AND grade_points <= 10),
  credits_earned INTEGER NOT NULL CHECK (credits_earned >= 0),
  passed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, subject_id)
);

CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  semester_id INTEGER NOT NULL REFERENCES academic_semesters(id) ON DELETE CASCADE,
  classes_total INTEGER NOT NULL CHECK (classes_total > 0),
  classes_attended INTEGER NOT NULL CHECK (classes_attended >= 0 AND classes_attended <= classes_total),
  attendance_percent NUMERIC(5, 2) NOT NULL CHECK (attendance_percent >= 0 AND attendance_percent <= 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, subject_id)
);

CREATE TABLE IF NOT EXISTS assignments (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(24) NOT NULL CHECK (status IN ('Pending', 'Submitted', 'Graded', 'Overdue')),
  score NUMERIC(5, 2),
  max_score NUMERIC(5, 2) NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  due_label VARCHAR(80) NOT NULL,
  due_date DATE,
  priority VARCHAR(16) NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
  status VARCHAR(24) NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Overdue')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  effort VARCHAR(40) NOT NULL DEFAULT '1 hour',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS goals (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  skill VARCHAR(120) NOT NULL DEFAULT 'Academic Growth',
  deadline VARCHAR(80) NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  status VARCHAR(24) NOT NULL CHECK (status IN ('Active', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS goal_milestones (
  id SERIAL PRIMARY KEY,
  goal_id INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS study_plans (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL UNIQUE REFERENCES student_profiles(id) ON DELETE CASCADE,
  semester_id INTEGER REFERENCES academic_semesters(id) ON DELETE SET NULL,
  title VARCHAR(180) NOT NULL,
  weekly_target_hours INTEGER NOT NULL DEFAULT 18 CHECK (weekly_target_hours > 0),
  focus_window VARCHAR(80) NOT NULL DEFAULT 'Afternoon (2:00 PM - 6:00 PM)',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS study_sessions (
  id SERIAL PRIMARY KEY,
  study_plan_id INTEGER NOT NULL REFERENCES study_plans(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  session_time VARCHAR(80) NOT NULL,
  duration VARCHAR(40) NOT NULL,
  activity VARCHAR(180) NOT NULL,
  reason TEXT,
  session_bucket VARCHAR(24) NOT NULL CHECK (session_bucket IN ('Today', 'This Week', 'Upcoming')),
  status VARCHAR(24) NOT NULL CHECK (status IN ('Scheduled', 'Completed', 'Missed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
