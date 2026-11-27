CREATE TABLE IF NOT EXISTS mentor_students (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL UNIQUE REFERENCES student_profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(24) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive'))
);

CREATE TABLE IF NOT EXISTS mentor_reviews (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  overall_remarks TEXT NOT NULL,
  recommended_actions TEXT NOT NULL,
  review_date DATE NOT NULL DEFAULT CURRENT_DATE,
  review_status VARCHAR(32) NOT NULL DEFAULT 'Published' CHECK (review_status IN ('Published', 'Follow-Up Required', 'Completed')),
  risk_level VARCHAR(24) NOT NULL CHECK (risk_level IN ('Excelling', 'On Track', 'Needs Attention', 'At Risk')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_feedback (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  review_id INTEGER REFERENCES mentor_reviews(id) ON DELETE CASCADE,
  category VARCHAR(24) NOT NULL CHECK (category IN ('Strength', 'Highlight', 'Recommendation')),
  feedback_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS improvement_areas (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  review_id INTEGER REFERENCES mentor_reviews(id) ON DELETE CASCADE,
  area_title VARCHAR(160) NOT NULL,
  details TEXT,
  priority VARCHAR(16) NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
  status VARCHAR(24) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_achievements (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Academic',
  description TEXT,
  awarded_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interventions (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  intervention_type VARCHAR(24) NOT NULL CHECK (intervention_type IN ('Academic', 'Attendance', 'Wellbeing', 'General')),
  title VARCHAR(200) NOT NULL,
  evidence TEXT,
  action_taken TEXT,
  follow_up_task TEXT,
  follow_up_due VARCHAR(80),
  outcome_summary TEXT,
  outcome_status VARCHAR(24) CHECK (outcome_status IN ('Positive', 'Neutral', 'Negative')),
  status VARCHAR(24) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Active', 'Completed', 'Dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS meetings (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  meeting_date VARCHAR(80) NOT NULL,
  meeting_time VARCHAR(40) NOT NULL,
  meeting_type VARCHAR(24) NOT NULL CHECK (meeting_type IN ('Online', 'Campus', 'Physical')),
  location VARCHAR(160) NOT NULL,
  purpose TEXT NOT NULL,
  requested_by VARCHAR(16) NOT NULL CHECK (requested_by IN ('STUDENT', 'MENTOR')),
  status VARCHAR(24) NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Requested', 'Scheduled', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
