-- Performance indexes targeting lateral risk lookups, audit streams, and student workspace queries
CREATE INDEX IF NOT EXISTS idx_mentor_reviews_student_date
  ON mentor_reviews (student_id, review_date DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_mentor_students_student_status
  ON mentor_students (student_id, status);

CREATE INDEX IF NOT EXISTS idx_mentor_students_mentor_status
  ON mentor_students (mentor_id, status);

CREATE INDEX IF NOT EXISTS idx_study_sessions_student_bucket
  ON study_sessions (student_id, session_bucket, id);

CREATE INDEX IF NOT EXISTS idx_interventions_status_created
  ON interventions (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_action_created
  ON activity_logs (action, created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_goal_milestones_goal_order
  ON goal_milestones (goal_id, sort_order, id);

CREATE INDEX IF NOT EXISTS idx_attendance_student_percent
  ON attendance (student_id, attendance_percent);
