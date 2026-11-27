-- Personalized AI Mentor conversation history and proposed study plans
CREATE TABLE IF NOT EXISTS ai_conversations (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL DEFAULT 'Academic Coaching Session',
  mode VARCHAR(40) NOT NULL DEFAULT 'Analyze',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  role VARCHAR(16) NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  mode VARCHAR(40) NOT NULL DEFAULT 'Analyze',
  structured_payload JSONB,
  model_used VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_study_plan_proposals (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  conversation_id INTEGER REFERENCES ai_conversations(id) ON DELETE SET NULL,
  summary TEXT NOT NULL,
  priorities_json JSONB NOT NULL,
  weekly_plan_json JSONB NOT NULL,
  next_actions_json JSONB NOT NULL,
  daily_hours NUMERIC(4, 1) NOT NULL DEFAULT 3.0,
  status VARCHAR(24) NOT NULL DEFAULT 'Proposed' CHECK (status IN ('Proposed', 'Approved', 'Rejected')),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_student_updated
  ON ai_conversations (student_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conv_created
  ON ai_messages (conversation_id, created_at ASC, id ASC);

CREATE INDEX IF NOT EXISTS idx_ai_messages_student_created
  ON ai_messages (student_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_study_plan_proposals_student_status
  ON ai_study_plan_proposals (student_id, status, created_at DESC);
