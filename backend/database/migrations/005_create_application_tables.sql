CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(24) NOT NULL CHECK (type IN ('Alert', 'Message', 'Reminder')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resources (
  id SERIAL PRIMARY KEY,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  resource_type VARCHAR(24) NOT NULL CHECK (resource_type IN ('Video', 'Article', 'Interactive', 'Document')),
  difficulty VARCHAR(24) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  duration VARCHAR(40) NOT NULL,
  recommendation_reason TEXT,
  url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_saved_resources (
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, resource_id)
);

CREATE TABLE IF NOT EXISTS announcements (
  id SERIAL PRIMARY KEY,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  audience VARCHAR(24) NOT NULL DEFAULT 'ALL' CHECK (audience IN ('ALL', 'STUDENTS', 'MENTORS')),
  priority VARCHAR(24) NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Normal', 'Important')),
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  actor_login_id VARCHAR(80) NOT NULL,
  action VARCHAR(40) NOT NULL,
  resource_type VARCHAR(80) NOT NULL,
  resource_id VARCHAR(80),
  details TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'Success' CHECK (status IN ('Success', 'Failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
