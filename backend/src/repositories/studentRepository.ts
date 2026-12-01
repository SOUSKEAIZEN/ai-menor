import { query, withTransaction } from "../../database/pool";
import { AppError } from "../utils/response";
import { logActivity } from "./activityRepository";
import { createNotification } from "./notificationRepository";

export async function findStudentByUserId(userId: number) {
  const result = await query<{
    id: number;
    user_id: number;
    login_id: string;
    full_name: string;
    email: string | null;
    student_code: string;
    course: string;
    branch: string;
    current_semester: number;
    academic_year: string;
    enrollment_status: string;
    phone: string | null;
    hostel_room: string | null;
    overall_cgpa: string;
    overall_attendance: string;
    mentor_id: number | null;
    mentor_user_id: number | null;
    mentor_name: string | null;
    mentor_role: string | null;
    mentor_department: string | null;
    mentor_expertise: string[] | null;
    mentor_availability: string | null;
    mentor_office: string | null;
    mentor_rating: string | null;
  }>(
    `
    SELECT
      sp.id, sp.user_id, u.login_id, u.full_name, u.email,
      sp.student_code, sp.course, sp.branch, sp.current_semester,
      sp.academic_year, sp.enrollment_status, sp.phone, sp.hostel_room,
      sp.overall_cgpa, sp.overall_attendance,
      mp.id AS mentor_id, mp.user_id AS mentor_user_id, mu.full_name AS mentor_name,
      mp.title AS mentor_role, mp.department AS mentor_department,
      mp.expertise AS mentor_expertise, mp.availability AS mentor_availability,
      mp.office_location AS mentor_office, mp.rating AS mentor_rating
    FROM student_profiles sp
    INNER JOIN users u ON u.id = sp.user_id
    LEFT JOIN mentor_students ms ON ms.student_id = sp.id AND ms.status = 'Active'
    LEFT JOIN mentor_profiles mp ON mp.id = ms.mentor_id
    LEFT JOIN users mu ON mu.id = mp.user_id
    WHERE sp.user_id = $1
    LIMIT 1
    `,
    [userId]
  );

  return result.rows[0] ?? null;
}

export async function getStudentSemestersAndResults(studentId: number) {
  const [semestersRes, resultsRes, cgpaRes] = await Promise.all([
    query<{
      semester_id: number;
      semester_number: number;
      semester_name: string;
      academic_term: string;
      is_current: boolean;
      sgpa: string;
      credits_total: string;
      credits_earned: string;
      average_marks: string;
      subjects_passed: string;
    }>(
      `
      SELECT
        sem.id AS semester_id,
        sem.semester_number,
        sem.name AS semester_name,
        sem.academic_term,
        sem.is_current,
        COALESCE(ROUND(SUM(ar.grade_points * s.credits) / NULLIF(SUM(s.credits), 0), 2), 0)::text AS sgpa,
        COALESCE(SUM(s.credits), 0)::text AS credits_total,
        COALESCE(SUM(ar.credits_earned), 0)::text AS credits_earned,
        COALESCE(ROUND(AVG(ar.total_marks), 2), 0)::text AS average_marks,
        COALESCE(SUM(CASE WHEN ar.passed THEN 1 ELSE 0 END), 0)::text AS subjects_passed
      FROM academic_semesters sem
      LEFT JOIN academic_results ar ON ar.semester_id = sem.id AND ar.student_id = $1
      LEFT JOIN subjects s ON s.id = ar.subject_id
      GROUP BY sem.id, sem.semester_number, sem.name, sem.academic_term, sem.is_current
      ORDER BY sem.semester_number ASC
      `,
      [studentId]
    ),
    query<{
      id: number;
      semester_id: number;
      semester_number: number;
      semester_name: string;
      subject_id: number;
      subject_code: string;
      subject_name: string;
      credits: number;
      internal_marks: string;
      external_marks: string;
      total_marks: string;
      grade_letter: string;
      grade_points: string;
      credits_earned: number;
      passed: boolean;
    }>(
      `
      SELECT
        ar.id, ar.semester_id, sem.semester_number, sem.name AS semester_name,
        s.id AS subject_id, s.code AS subject_code, s.name AS subject_name, s.credits,
        ar.internal_marks, ar.external_marks, ar.total_marks,
        ar.grade_letter, ar.grade_points, ar.credits_earned, ar.passed
      FROM academic_results ar
      INNER JOIN subjects s ON s.id = ar.subject_id
      INNER JOIN academic_semesters sem ON sem.id = ar.semester_id
      WHERE ar.student_id = $1
      ORDER BY sem.semester_number ASC, s.code ASC
      `,
      [studentId]
    ),
    query<{
      cgpa: string;
      total_credits_earned: string;
      subjects_passed: string;
      total_subjects: string;
    }>(
      `
      SELECT
        COALESCE(ROUND(SUM(ar.grade_points * s.credits) / NULLIF(SUM(s.credits), 0), 2), 0)::text AS cgpa,
        COALESCE(SUM(ar.credits_earned), 0)::text AS total_credits_earned,
        COALESCE(SUM(CASE WHEN ar.passed THEN 1 ELSE 0 END), 0)::text AS subjects_passed,
        COUNT(ar.id)::text AS total_subjects
      FROM academic_results ar
      INNER JOIN subjects s ON s.id = ar.subject_id
      WHERE ar.student_id = $1
      `,
      [studentId]
    ),
  ]);

  return {
    summary: {
      cgpa: Number(cgpaRes.rows[0]?.cgpa ?? 0),
      totalCreditsEarned: Number(cgpaRes.rows[0]?.total_credits_earned ?? 0),
      subjectsPassed: Number(cgpaRes.rows[0]?.subjects_passed ?? 0),
      totalSubjects: Number(cgpaRes.rows[0]?.total_subjects ?? 0),
    },
    semesters: semestersRes.rows.map((sem) => ({
      semesterId: sem.semester_id,
      semesterNumber: sem.semester_number,
      name: sem.semester_name,
      academicTerm: sem.academic_term,
      isCurrent: sem.is_current,
      sgpa: Number(sem.sgpa),
      creditsTotal: Number(sem.credits_total),
      creditsEarned: Number(sem.credits_earned),
      averageMarks: Number(sem.average_marks),
      subjectsPassed: Number(sem.subjects_passed),
    })),
    results: resultsRes.rows.map((r) => ({
      id: r.id,
      semesterId: r.semester_id,
      semesterNumber: r.semester_number,
      semesterName: r.semester_name,
      subjectId: r.subject_id,
      subjectCode: r.subject_code,
      subjectName: r.subject_name,
      credits: r.credits,
      internalMarks: Number(r.internal_marks),
      externalMarks: Number(r.external_marks),
      totalMarks: Number(r.total_marks),
      gradeLetter: r.grade_letter,
      gradePoints: Number(r.grade_points),
      creditsEarned: r.credits_earned,
      passed: r.passed,
    })),
  };
}

export async function getStudentSubjects(studentId: number, semesterNumber?: number) {
  const params: unknown[] = [studentId];
  let semesterClause = "";
  if (semesterNumber) {
    params.push(semesterNumber);
    semesterClause = `AND sem.semester_number = $${params.length}`;
  }

  const result = await query<{
    id: number;
    subject_id: number;
    code: string;
    name: string;
    credits: number;
    semester_number: number;
    semester_name: string;
    is_current_semester: boolean;
    progress_percent: number;
    status: "Strong" | "Average" | "Needs Attention";
    attendance_percent: string;
    total_marks: string;
    grade_letter: string;
  }>(
    `
    SELECT
      ss.id, s.id AS subject_id, s.code, s.name, s.credits,
      sem.semester_number, sem.name AS semester_name, sem.is_current AS is_current_semester,
      ss.progress_percent, ss.status,
      COALESCE(att.attendance_percent, 0)::text AS attendance_percent,
      COALESCE(ar.total_marks, 0)::text AS total_marks,
      COALESCE(ar.grade_letter, 'N/A') AS grade_letter
    FROM student_subjects ss
    INNER JOIN subjects s ON s.id = ss.subject_id
    INNER JOIN academic_semesters sem ON sem.id = ss.semester_id
    LEFT JOIN attendance att ON att.student_id = ss.student_id AND att.subject_id = ss.subject_id
    LEFT JOIN academic_results ar ON ar.student_id = ss.student_id AND ar.subject_id = ss.subject_id
    WHERE ss.student_id = $1 ${semesterClause}
    ORDER BY sem.semester_number DESC, s.code ASC
    `,
    params
  );

  return result.rows.map((r) => ({
    id: r.subject_id,
    code: r.code,
    name: r.name,
    credits: r.credits,
    semesterNumber: r.semester_number,
    semesterName: r.semester_name,
    isCurrentSemester: r.is_current_semester,
    progress: r.progress_percent,
    attendance: Number(r.attendance_percent),
    totalMarks: Number(r.total_marks),
    gradeLetter: r.grade_letter,
    status: r.status,
  }));
}

export async function getStudentAttendance(studentId: number) {
  const rows = await query<{
    id: number;
    subject_id: number;
    subject_code: string;
    subject_name: string;
    semester_number: number;
    is_current: boolean;
    classes_total: number;
    classes_attended: number;
    attendance_percent: string;
  }>(
    `
    SELECT
      a.id, s.id AS subject_id, s.code AS subject_code, s.name AS subject_name,
      sem.semester_number, sem.is_current,
      a.classes_total, a.classes_attended, a.attendance_percent
    FROM attendance a
    INNER JOIN subjects s ON s.id = a.subject_id
    INNER JOIN academic_semesters sem ON sem.id = a.semester_id
    WHERE a.student_id = $1
    ORDER BY sem.semester_number DESC, s.code ASC
    `,
    [studentId]
  );

  return rows.rows.map((r) => ({
    id: r.id,
    subjectId: r.subject_id,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
    semesterNumber: r.semester_number,
    isCurrent: r.is_current,
    classesTotal: r.classes_total,
    classesAttended: r.classes_attended,
    classesMissed: r.classes_total - r.classes_attended,
    attendancePercent: Number(r.attendance_percent),
  }));
}

export async function getStudentFeedback(studentId: number) {
  const reviewsRes = await query<{
    id: number;
    mentor_name: string;
    mentor_role: string;
    overall_remarks: string;
    recommended_actions: string;
    review_date: Date;
    review_status: string;
    risk_level: string;
  }>(
    `
    SELECT
      mr.id, mu.full_name AS mentor_name, mp.title AS mentor_role,
      mr.overall_remarks, mr.recommended_actions, mr.review_date,
      mr.review_status, mr.risk_level
    FROM mentor_reviews mr
    INNER JOIN mentor_profiles mp ON mp.id = mr.mentor_id
    INNER JOIN users mu ON mu.id = mp.user_id
    WHERE mr.student_id = $1
    ORDER BY mr.review_date DESC, mr.id DESC
    `,
    [studentId]
  );

  const highlightsRes = await query<{
    id: number;
    category: string;
    feedback_text: string;
    created_at: Date;
  }>(
    `
    SELECT id, category, feedback_text, created_at
    FROM student_feedback
    WHERE student_id = $1
    ORDER BY id ASC
    `,
    [studentId]
  );

  const improvementRes = await query<{
    id: number;
    area_title: string;
    details: string | null;
    priority: string;
    status: string;
  }>(
    `
    SELECT id, area_title, details, priority, status
    FROM improvement_areas
    WHERE student_id = $1
    ORDER BY id ASC
    `,
    [studentId]
  );

  return {
    reviews: reviewsRes.rows.map((r) => ({
      id: r.id,
      mentorName: r.mentor_name,
      mentorRole: r.mentor_role,
      overallRemarks: r.overall_remarks,
      recommendedActions: r.recommended_actions,
      reviewDate: r.review_date,
      reviewStatus: r.review_status,
      riskLevel: r.risk_level,
    })),
    highlights: highlightsRes.rows.map((h) => ({
      id: h.id,
      category: h.category,
      text: h.feedback_text,
      createdAt: h.created_at,
    })),
    improvementAreas: improvementRes.rows.map((i) => ({
      id: i.id,
      title: i.area_title,
      details: i.details,
      priority: i.priority,
      status: i.status,
    })),
  };
}

export async function getStudentGoals(studentId: number) {
  const goalsRes = await query<{
    id: number;
    title: string;
    description: string | null;
    skill: string;
    deadline: string;
    progress: number;
    status: "Active" | "Completed";
  }>(
    `
    SELECT id, title, description, skill, deadline, progress, status
    FROM goals
    WHERE student_id = $1
    ORDER BY id DESC
    `,
    [studentId]
  );

  const milestonesRes = await query<{
    id: number;
    goal_id: number;
    title: string;
    is_completed: boolean;
    sort_order: number;
  }>(
    `
    SELECT gm.id, gm.goal_id, gm.title, gm.is_completed, gm.sort_order
    FROM goal_milestones gm
    INNER JOIN goals g ON g.id = gm.goal_id
    WHERE g.student_id = $1
    ORDER BY gm.sort_order ASC, gm.id ASC
    `,
    [studentId]
  );

  const byGoal = new Map<number, { id: number; title: string; completed: boolean }[]>();
  for (const m of milestonesRes.rows) {
    const arr = byGoal.get(m.goal_id) ?? [];
    arr.push({ id: m.id, title: m.title, completed: m.is_completed });
    byGoal.set(m.goal_id, arr);
  }

  return goalsRes.rows.map((g) => ({
    id: g.id,
    title: g.title,
    description: g.description ?? "",
    skill: g.skill,
    deadline: g.deadline,
    progress: g.progress,
    status: g.status,
    milestones: byGoal.get(g.id) ?? [],
  }));
}

export async function createStudentGoal(
  studentId: number,
  input: {
    title: string;
    description: string;
    skill: string;
    deadline: string;
    milestones?: string[];
  }
) {
  return withTransaction(async (client) => {
    const goalRes = await client.query<{ id: number }>(
      `
      INSERT INTO goals (student_id, title, description, skill, deadline, progress, status)
      VALUES ($1, $2, $3, $4, $5, 0, 'Active')
      RETURNING id
      `,
      [studentId, input.title, input.description, input.skill, input.deadline]
    );
    const goalId = goalRes.rows[0].id;
    const milestones =
      input.milestones && input.milestones.length > 0
        ? input.milestones
        : ["Define key study topics", "Complete practice exercises"];

    for (let i = 0; i < milestones.length; i++) {
      await client.query(
        `
        INSERT INTO goal_milestones (goal_id, title, is_completed, sort_order)
        VALUES ($1, $2, FALSE, $3)
        `,
        [goalId, milestones[i], i + 1]
      );
    }

    const goals = await getStudentGoals(studentId);
    return goals.find((g) => g.id === goalId) ?? null;
  });
}

export async function toggleStudentGoalMilestone(
  studentId: number,
  goalId: number,
  milestoneId: number
) {
  return withTransaction(async (client) => {
    const checkRes = await client.query<{ is_completed: boolean }>(
      `
      SELECT gm.is_completed
      FROM goal_milestones gm
      INNER JOIN goals g ON g.id = gm.goal_id
      WHERE gm.id = $1 AND gm.goal_id = $2 AND g.student_id = $3
      LIMIT 1
      `,
      [milestoneId, goalId, studentId]
    );
    if (checkRes.rowCount === 0) {
      throw new AppError("Goal milestone not found", 404);
    }

    await client.query(
      `
      UPDATE goal_milestones
      SET is_completed = NOT is_completed
      WHERE id = $1 AND goal_id = $2
      `,
      [milestoneId, goalId]
    );

    const statsRes = await client.query<{ total: string; completed: string }>(
      `
      SELECT COUNT(*)::text AS total,
             COALESCE(SUM(CASE WHEN is_completed THEN 1 ELSE 0 END), 0)::text AS completed
      FROM goal_milestones
      WHERE goal_id = $1
      `,
      [goalId]
    );

    const total = Number(statsRes.rows[0]?.total ?? 0);
    const completed = Number(statsRes.rows[0]?.completed ?? 0);
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    const status = progress === 100 ? "Completed" : "Active";

    await client.query(
      `
      UPDATE goals
      SET progress = $1, status = $2, updated_at = NOW()
      WHERE id = $3 AND student_id = $4
      `,
      [progress, status, goalId, studentId]
    );

    return { goalId, milestoneId, progress, status };
  });
}

export async function getStudentTasks(studentId: number) {
  const res = await query<{
    id: number;
    title: string;
    description: string | null;
    subject_id: number | null;
    subject_code: string | null;
    subject_name: string | null;
    due_label: string;
    priority: "High" | "Medium" | "Low";
    status: "Pending" | "In Progress" | "Completed" | "Overdue";
    progress: number;
    effort: string;
  }>(
    `
    SELECT
      t.id, t.title, t.description, t.subject_id,
      s.code AS subject_code, s.name AS subject_name,
      t.due_label, t.priority, t.status, t.progress, t.effort
    FROM tasks t
    LEFT JOIN subjects s ON s.id = t.subject_id
    WHERE t.student_id = $1
    ORDER BY t.id DESC
    `,
    [studentId]
  );

  return res.rows.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    subjectId: t.subject_id,
    subjectCode: t.subject_code ?? "GENERAL",
    subjectName: t.subject_name ?? "General",
    due: t.due_label,
    priority: t.priority,
    status: t.status,
    progress: t.progress,
    effort: t.effort,
  }));
}

export async function createStudentTask(
  studentId: number,
  input: {
    title: string;
    subjectId?: number | null;
    dueLabel: string;
    priority: "High" | "Medium" | "Low";
    effort: string;
  }
) {
  const res = await query<{ id: number }>(
    `
    INSERT INTO tasks (student_id, subject_id, title, due_label, priority, status, progress, effort)
    VALUES ($1, $2, $3, $4, $5, 'Pending', 0, $6)
    RETURNING id
    `,
    [studentId, input.subjectId ?? null, input.title, input.dueLabel, input.priority, input.effort]
  );
  const all = await getStudentTasks(studentId);
  return all.find((t) => t.id === res.rows[0].id) ?? null;
}

export async function updateStudentTask(
  studentId: number,
  taskId: number,
  input: { status?: "Pending" | "In Progress" | "Completed" | "Overdue"; progress?: number }
) {
  const existing = await query<{ id: number; status: string; progress: number }>(
    `SELECT id, status, progress FROM tasks WHERE id = $1 AND student_id = $2 LIMIT 1`,
    [taskId, studentId]
  );
  if (existing.rowCount === 0) {
    throw new AppError("Task not found", 404);
  }

  let nextProgress = input.progress ?? existing.rows[0].progress;
  let nextStatus = input.status ?? existing.rows[0].status;

  if (input.status === "Completed") {
    nextProgress = 100;
  } else if (input.progress === 100) {
    nextStatus = "Completed";
  } else if (input.progress !== undefined && input.progress > 0 && nextStatus === "Pending") {
    nextStatus = "In Progress";
  }

  await query(
    `
    UPDATE tasks
    SET status = $1, progress = $2, updated_at = NOW()
    WHERE id = $3 AND student_id = $4
    `,
    [nextStatus, nextProgress, taskId, studentId]
  );

  const all = await getStudentTasks(studentId);
  return all.find((t) => t.id === taskId) ?? null;
}

export async function getStudentStudyPlan(studentId: number) {
  const planRes = await query<{
    id: number;
    title: string;
    weekly_target_hours: number;
    focus_window: string;
  }>(
    `
    SELECT id, title, weekly_target_hours, focus_window
    FROM study_plans
    WHERE student_id = $1
    LIMIT 1
    `,
    [studentId]
  );

  const sessionsRes = await query<{
    id: number;
    subject_id: number | null;
    subject_code: string | null;
    subject_name: string | null;
    session_time: string;
    duration: string;
    activity: string;
    reason: string | null;
    session_bucket: "Today" | "This Week" | "Upcoming";
    status: "Scheduled" | "Completed" | "Missed";
  }>(
    `
    SELECT
      ss.id, ss.subject_id, s.code AS subject_code, s.name AS subject_name,
      ss.session_time, ss.duration, ss.activity, ss.reason,
      ss.session_bucket, ss.status
    FROM study_sessions ss
    LEFT JOIN subjects s ON s.id = ss.subject_id
    WHERE ss.student_id = $1
    ORDER BY ss.id DESC
    `,
    [studentId]
  );

  return {
    plan: planRes.rows[0] ?? null,
    sessions: sessionsRes.rows.map((s) => ({
      id: s.id,
      subjectId: s.subject_id,
      subjectCode: s.subject_code ?? "GENERAL",
      subjectName: s.subject_name ?? "General Study",
      time: s.session_time,
      duration: s.duration,
      activity: s.activity,
      reason: s.reason ?? "",
      date: s.session_bucket,
      status: s.status,
    })),
  };
}

export async function createStudentStudySession(
  studentId: number,
  input: {
    subjectId?: number | null;
    sessionTime: string;
    duration: string;
    activity: string;
    reason: string;
    sessionBucket: "Today" | "This Week" | "Upcoming";
  }
) {
  const planRes = await query<{ id: number }>(
    `SELECT id FROM study_plans WHERE student_id = $1 LIMIT 1`,
    [studentId]
  );
  if (planRes.rowCount === 0) {
    throw new AppError("Study plan not found", 404);
  }

  const inserted = await query<{ id: number }>(
    `
    INSERT INTO study_sessions (
      study_plan_id, student_id, subject_id, session_time, duration, activity, reason, session_bucket, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Scheduled')
    RETURNING id
    `,
    [
      planRes.rows[0].id,
      studentId,
      input.subjectId ?? null,
      input.sessionTime,
      input.duration,
      input.activity,
      input.reason,
      input.sessionBucket,
    ]
  );

  const plan = await getStudentStudyPlan(studentId);
  return plan.sessions.find((s) => s.id === inserted.rows[0].id) ?? null;
}

export async function completeStudentStudySession(studentId: number, sessionId: number) {
  const res = await query(
    `
    UPDATE study_sessions
    SET status = 'Completed', updated_at = NOW()
    WHERE id = $1 AND student_id = $2
    RETURNING id
    `,
    [sessionId, studentId]
  );
  if ((res.rowCount ?? 0) === 0) {
    throw new AppError("Study session not found", 404);
  }
  return { id: sessionId, status: "Completed" as const };
}

export async function getStudentResources(studentId: number) {
  const res = await query<{
    id: number;
    subject_id: number | null;
    subject_code: string | null;
    subject_name: string | null;
    title: string;
    resource_type: string;
    difficulty: string;
    duration: string;
    recommendation_reason: string | null;
    url: string | null;
    saved: boolean;
  }>(
    `
    SELECT
      r.id, r.subject_id, s.code AS subject_code, s.name AS subject_name,
      r.title, r.resource_type, r.difficulty, r.duration, r.recommendation_reason, r.url,
      (ssr.student_id IS NOT NULL) AS saved
    FROM resources r
    LEFT JOIN subjects s ON s.id = r.subject_id
    LEFT JOIN student_saved_resources ssr
      ON ssr.resource_id = r.id AND ssr.student_id = $1
    ORDER BY r.id ASC
    `,
    [studentId]
  );

  return res.rows.map((r) => ({
    id: r.id,
    subjectId: r.subject_id,
    subjectCode: r.subject_code ?? "CS",
    subjectName: r.subject_name ?? "Computer Science",
    title: r.title,
    type: r.resource_type,
    difficulty: r.difficulty,
    duration: r.duration,
    why: r.recommendation_reason ?? "",
    url: r.url,
    saved: r.saved,
  }));
}

export async function toggleStudentResourceBookmark(studentId: number, resourceId: number) {
  const existsRes = await query(`SELECT id FROM resources WHERE id = $1 LIMIT 1`, [resourceId]);
  if ((existsRes.rowCount ?? 0) === 0) {
    throw new AppError("Resource not found", 404);
  }

  const savedRes = await query(
    `SELECT 1 FROM student_saved_resources WHERE student_id = $1 AND resource_id = $2`,
    [studentId, resourceId]
  );

  if ((savedRes.rowCount ?? 0) > 0) {
    await query(
      `DELETE FROM student_saved_resources WHERE student_id = $1 AND resource_id = $2`,
      [studentId, resourceId]
    );
    return { resourceId, saved: false };
  }

  await query(
    `INSERT INTO student_saved_resources (student_id, resource_id) VALUES ($1, $2)`,
    [studentId, resourceId]
  );
  return { resourceId, saved: true };
}

export async function getStudentAchievements(studentId: number) {
  const res = await query<{
    id: number;
    title: string;
    category: string;
    description: string | null;
    awarded_date: Date;
  }>(
    `
    SELECT id, title, category, description, awarded_date
    FROM student_achievements
    WHERE student_id = $1
    ORDER BY awarded_date DESC, id DESC
    `,
    [studentId]
  );

  return res.rows.map((a) => ({
    id: a.id,
    title: a.title,
    category: a.category,
    description: a.description,
    awardedDate: a.awarded_date,
  }));
}

export async function requestStudentMentorMeeting(
  student: NonNullable<Awaited<ReturnType<typeof findStudentByUserId>>>,
  input: { date: string; time: string; purpose: string }
) {
  if (!student.mentor_id || !student.mentor_user_id) {
    throw new AppError("No mentor assigned to this student", 400);
  }

  return withTransaction(async (client) => {
    const meetingRes = await client.query<{ id: number }>(
      `
      INSERT INTO meetings (
        mentor_id, student_id, meeting_date, meeting_time, meeting_type, location, purpose, requested_by, status
      )
      VALUES ($1, $2, $3, $4, 'Online', 'Video Room', $5, 'STUDENT', 'Requested')
      RETURNING id
      `,
      [student.mentor_id, student.id, input.date, input.time, input.purpose]
    );

    await createNotification(
      {
        userId: student.user_id,
        title: "Meeting Requested",
        message: `Requested meeting with ${student.mentor_name} on ${input.date} at ${input.time} for ${input.purpose}.`,
        type: "Message",
      },
      client
    );

    await createNotification(
      {
        userId: student.mentor_user_id!,
        title: "New Student Meeting Request",
        message: `${student.full_name} requested a meeting on ${input.date} at ${input.time}: ${input.purpose}.`,
        type: "Reminder",
      },
      client
    );

    await logActivity(
      {
        actorUserId: student.user_id,
        actorLoginId: student.login_id,
        action: "CREATE",
        resourceType: "MeetingRequest",
        resourceId: meetingRes.rows[0].id.toString(),
        details: `Student requested meeting for ${input.date} ${input.time}`,
      },
      client
    );

    return { id: meetingRes.rows[0].id, status: "Requested" };
  });
}

export async function getStudentMeetings(studentId: number) {
  const res = await query<{
    id: number;
    meeting_date: string;
    meeting_time: string;
    meeting_type: string;
    location: string;
    purpose: string;
    status: string;
  }>(
    `
    SELECT id, meeting_date, meeting_time, meeting_type, location, purpose, status
    FROM meetings
    WHERE student_id = $1
    ORDER BY id DESC
    `,
    [studentId]
  );

  return res.rows.map((m) => ({
    id: m.id,
    date: m.meeting_date,
    time: m.meeting_time,
    type: m.meeting_type,
    location: m.location,
    purpose: m.purpose,
    status: m.status,
  }));
}
