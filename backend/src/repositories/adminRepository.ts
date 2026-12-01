import { query } from "../../database/pool";
import { AppError } from "../utils/response";
import {
  getStudentAchievements,
  getStudentAttendance,
  getStudentFeedback,
  getStudentGoals,
  getStudentSemestersAndResults,
} from "./studentRepository";

export async function getAdminOverview() {
  const [statsRes, atRiskRes, semesterAvgRes, interventionOutcomesRes, logsRes] = await Promise.all([
    query<{
      total_students: string;
      total_mentors: string;
      avg_cgpa: string;
      avg_attendance: string;
      active_interventions: string;
      total_resources: string;
    }>(
      `
      SELECT
        (SELECT COUNT(*) FROM student_profiles)::text AS total_students,
        (SELECT COUNT(*) FROM mentor_profiles)::text AS total_mentors,
        (SELECT COALESCE(ROUND(AVG(overall_cgpa), 2), 0) FROM student_profiles)::text AS avg_cgpa,
        (SELECT COALESCE(ROUND(AVG(overall_attendance), 1), 0) FROM student_profiles)::text AS avg_attendance,
        (SELECT COUNT(*) FROM interventions WHERE status IN ('Pending', 'Active'))::text AS active_interventions,
        (SELECT COUNT(*) FROM resources)::text AS total_resources
      `
    ),
    query<{
      student_id: number;
      full_name: string;
      student_code: string;
      overall_cgpa: string;
      overall_attendance: string;
      risk_level: string;
    }>(
      `
      SELECT
        sp.id AS student_id, u.full_name, sp.student_code,
        sp.overall_cgpa, sp.overall_attendance,
        COALESCE(lr.risk_level, 'On Track') AS risk_level
      FROM student_profiles sp
      INNER JOIN users u ON u.id = sp.user_id
      LEFT JOIN LATERAL (
        SELECT risk_level FROM mentor_reviews mr
        WHERE mr.student_id = sp.id
        ORDER BY mr.review_date DESC, mr.id DESC
        LIMIT 1
      ) lr ON TRUE
      WHERE COALESCE(lr.risk_level, 'On Track') IN ('At Risk', 'Needs Attention')
      ORDER BY sp.overall_cgpa ASC
      `
    ),
    query<{ semester_number: number; avg_marks: string; avg_sgpa: string }>(
      `
      SELECT
        sem.semester_number,
        COALESCE(ROUND(AVG(ar.total_marks), 1), 0)::text AS avg_marks,
        COALESCE(ROUND(SUM(ar.grade_points * s.credits) / NULLIF(SUM(s.credits), 0), 2), 0)::text AS avg_sgpa
      FROM academic_semesters sem
      LEFT JOIN academic_results ar ON ar.semester_id = sem.id
      LEFT JOIN subjects s ON s.id = ar.subject_id
      GROUP BY sem.semester_number
      ORDER BY sem.semester_number ASC
      `
    ),
    query<{ outcome_status: string; count: string }>(
      `
      SELECT outcome_status, COUNT(*)::text AS count
      FROM interventions
      WHERE outcome_status IS NOT NULL
      GROUP BY outcome_status
      `
    ),
    query<{
      id: number;
      actor_login_id: string;
      action: string;
      resource_type: string;
      details: string | null;
      status: string;
      created_at: Date;
    }>(
      `
      SELECT id, actor_login_id, action, resource_type, details, status, created_at
      FROM activity_logs
      ORDER BY created_at DESC, id DESC
      LIMIT 6
      `
    ),
  ]);

  const s = statsRes.rows[0];
  return {
    metrics: {
      totalStudents: Number(s.total_students),
      totalMentors: Number(s.total_mentors),
      averageCgpa: Number(s.avg_cgpa),
      averageAttendance: Number(s.avg_attendance),
      atRiskCount: atRiskRes.rows.length,
      activeInterventions: Number(s.active_interventions),
      totalResources: Number(s.total_resources),
    },
    attentionRequired: atRiskRes.rows.map((r) => ({
      studentId: r.student_id,
      name: r.full_name,
      studentCode: r.student_code,
      cgpa: Number(r.overall_cgpa),
      attendance: Number(r.overall_attendance),
      riskLevel: r.risk_level,
    })),
    semesterTrends: semesterAvgRes.rows.map((sem) => ({
      semester: `Sem ${sem.semester_number}`,
      avgMarks: Number(sem.avg_marks),
      avgSgpa: Number(sem.avg_sgpa),
    })),
    interventionOutcomes: interventionOutcomesRes.rows.map((o) => ({
      status: o.outcome_status,
      count: Number(o.count),
    })),
    recentActivity: logsRes.rows,
  };
}

export async function getAdminStudents(options: {
  search?: string;
  limit: number;
  offset: number;
}) {
  const params: unknown[] = [];
  let whereSql = "";

  if (options.search && options.search.trim().length > 0) {
    params.push(`%${options.search.trim()}%`);
    whereSql = `WHERE u.full_name ILIKE $1 OR sp.student_code ILIKE $1 OR u.login_id ILIKE $1`;
  }

  const countParams = [...params];
  const listParams = [...params, options.limit, options.offset];

  const [countRes, listRes] = await Promise.all([
    query<{ total: string }>(
      `
      SELECT COUNT(*)::text AS total
      FROM student_profiles sp
      INNER JOIN users u ON u.id = sp.user_id
      ${whereSql}
      `,
      countParams
    ),
    query<{
      id: number;
      login_id: string;
      student_code: string;
      full_name: string;
      course: string;
      branch: string;
      current_semester: number;
      enrollment_status: string;
      overall_cgpa: string;
      overall_attendance: string;
      mentor_name: string | null;
      risk_level: string | null;
    }>(
      `
      SELECT
        sp.id, u.login_id, sp.student_code, u.full_name, sp.course, sp.branch,
        sp.current_semester, sp.enrollment_status, sp.overall_cgpa, sp.overall_attendance,
        mu.full_name AS mentor_name, lr.risk_level
      FROM student_profiles sp
      INNER JOIN users u ON u.id = sp.user_id
      LEFT JOIN mentor_students ms ON ms.student_id = sp.id AND ms.status = 'Active'
      LEFT JOIN mentor_profiles mp ON mp.id = ms.mentor_id
      LEFT JOIN users mu ON mu.id = mp.user_id
      LEFT JOIN LATERAL (
        SELECT risk_level FROM mentor_reviews mr
        WHERE mr.student_id = sp.id
        ORDER BY mr.review_date DESC, mr.id DESC
        LIMIT 1
      ) lr ON TRUE
      ${whereSql}
      ORDER BY sp.id ASC
      LIMIT $${listParams.length - 1} OFFSET $${listParams.length}
      `,
      listParams
    ),
  ]);

  return {
    total: Number(countRes.rows[0]?.total ?? 0),
    students: listRes.rows.map((s) => ({
      id: s.id,
      loginId: s.login_id,
      studentCode: s.student_code,
      name: s.full_name,
      program: `${s.course} ${s.branch}`,
      currentSemester: s.current_semester,
      status: s.enrollment_status,
      cgpa: Number(s.overall_cgpa),
      attendance: Number(s.overall_attendance),
      mentorName: s.mentor_name ?? "Unassigned",
      riskLevel: s.risk_level ?? "On Track",
    })),
  };
}

export async function getAdminStudentById(studentId: number) {
  const res = await query<{
    id: number;
    login_id: string;
    full_name: string;
    email: string | null;
    student_code: string;
    course: string;
    branch: string;
    current_semester: number;
    academic_year: string;
    enrollment_status: string;
    overall_cgpa: string;
    overall_attendance: string;
    mentor_name: string | null;
  }>(
    `
    SELECT
      sp.id, u.login_id, u.full_name, u.email, sp.student_code, sp.course, sp.branch,
      sp.current_semester, sp.academic_year, sp.enrollment_status,
      sp.overall_cgpa, sp.overall_attendance, mu.full_name AS mentor_name
    FROM student_profiles sp
    INNER JOIN users u ON u.id = sp.user_id
    LEFT JOIN mentor_students ms ON ms.student_id = sp.id AND ms.status = 'Active'
    LEFT JOIN mentor_profiles mp ON mp.id = ms.mentor_id
    LEFT JOIN users mu ON mu.id = mp.user_id
    WHERE sp.id = $1
    LIMIT 1
    `,
    [studentId]
  );

  if ((res.rowCount ?? 0) === 0) {
    throw new AppError("Student not found", 404);
  }

  const [academic, attendance, feedback, goals, achievements] = await Promise.all([
    getStudentSemestersAndResults(studentId),
    getStudentAttendance(studentId),
    getStudentFeedback(studentId),
    getStudentGoals(studentId),
    getStudentAchievements(studentId),
  ]);

  return {
    student: {
      ...res.rows[0],
      overall_cgpa: Number(res.rows[0].overall_cgpa),
      overall_attendance: Number(res.rows[0].overall_attendance),
    },
    academic,
    attendance,
    feedback,
    goals,
    achievements,
  };
}

export async function getAdminMentors() {
  const res = await query<{
    id: number;
    login_id: string;
    employee_code: string;
    full_name: string;
    title: string;
    department: string;
    expertise: string[];
    availability: string;
    rating: string;
    assigned_students: string;
  }>(
    `
    SELECT
      mp.id, u.login_id, mp.employee_code, u.full_name, mp.title, mp.department,
      mp.expertise, mp.availability, mp.rating,
      COUNT(ms.student_id)::text AS assigned_students
    FROM mentor_profiles mp
    INNER JOIN users u ON u.id = mp.user_id
    LEFT JOIN mentor_students ms ON ms.mentor_id = mp.id AND ms.status = 'Active'
    GROUP BY mp.id, u.login_id, mp.employee_code, u.full_name, mp.title, mp.department, mp.expertise, mp.availability, mp.rating
    ORDER BY mp.id ASC
    `
  );

  return res.rows.map((m) => ({
    id: m.id,
    loginId: m.login_id,
    employeeCode: m.employee_code,
    name: m.full_name,
    role: m.title,
    department: m.department,
    expertise: m.expertise,
    availability: m.availability,
    rating: Number(m.rating),
    assignedStudents: Number(m.assigned_students),
    capacity: 15,
    status: "Active",
  }));
}

export async function getAdminAcademicStructure() {
  const semestersRes = await query<{
    id: number;
    semester_number: number;
    name: string;
    academic_term: string;
    is_current: boolean;
  }>(
    `SELECT id, semester_number, name, academic_term, is_current FROM academic_semesters ORDER BY semester_number ASC`
  );

  const subjectsRes = await query<{
    id: number;
    semester_number: number;
    code: string;
    name: string;
    credits: number;
    avg_marks: string;
    pass_rate: string;
  }>(
    `
    SELECT
      s.id, sem.semester_number, s.code, s.name, s.credits,
      COALESCE(ROUND(AVG(ar.total_marks), 1), 0)::text AS avg_marks,
      COALESCE(ROUND(AVG(CASE WHEN ar.passed THEN 100 ELSE 0 END), 1), 0)::text AS pass_rate
    FROM subjects s
    INNER JOIN academic_semesters sem ON sem.id = s.semester_id
    LEFT JOIN academic_results ar ON ar.subject_id = s.id
    GROUP BY s.id, sem.semester_number, s.code, s.name, s.credits
    ORDER BY sem.semester_number ASC, s.code ASC
    `
  );

  return {
    program: {
      course: "B.Tech",
      branch: "Computer Science & Engineering",
      totalSemesters: semestersRes.rows.length,
      totalSubjects: subjectsRes.rows.length,
    },
    semesters: semestersRes.rows,
    subjects: subjectsRes.rows.map((sub) => ({
      ...sub,
      avgMarks: Number(sub.avg_marks),
      passRate: Number(sub.pass_rate),
    })),
  };
}

export async function getAdminAnalytics() {
  const [topRes, summaryRes, semPerfRes, subjectPerfRes, attDistRes] = await Promise.all([
    query<{
      id: number;
      full_name: string;
      student_code: string;
      overall_cgpa: string;
      overall_attendance: string;
    }>(
      `
      SELECT sp.id, u.full_name, sp.student_code, sp.overall_cgpa, sp.overall_attendance
      FROM student_profiles sp
      INNER JOIN users u ON u.id = sp.user_id
      ORDER BY sp.overall_cgpa DESC, sp.overall_attendance DESC
      LIMIT 1
      `
    ),
    query<{
      total_students: string;
      total_mentors: string;
      avg_cgpa: string;
      avg_attendance: string;
      attention_count: string;
    }>(
      `
      SELECT
        (SELECT COUNT(*) FROM student_profiles)::text AS total_students,
        (SELECT COUNT(*) FROM mentor_profiles)::text AS total_mentors,
        (SELECT COALESCE(ROUND(AVG(overall_cgpa), 2), 0) FROM student_profiles)::text AS avg_cgpa,
        (SELECT COALESCE(ROUND(AVG(overall_attendance), 1), 0) FROM student_profiles)::text AS avg_attendance,
        (
          SELECT COUNT(*) FROM student_profiles sp
          LEFT JOIN LATERAL (
            SELECT risk_level FROM mentor_reviews mr WHERE mr.student_id = sp.id ORDER BY mr.review_date DESC, mr.id DESC LIMIT 1
          ) lr ON TRUE
          WHERE COALESCE(lr.risk_level, 'On Track') IN ('At Risk', 'Needs Attention')
        )::text AS attention_count
      `
    ),
    query<{ semester_number: number; avg_sgpa: string; avg_marks: string }>(
      `
      SELECT
        sem.semester_number,
        COALESCE(ROUND(SUM(ar.grade_points * s.credits) / NULLIF(SUM(s.credits), 0), 2), 0)::text AS avg_sgpa,
        COALESCE(ROUND(AVG(ar.total_marks), 1), 0)::text AS avg_marks
      FROM academic_semesters sem
      LEFT JOIN academic_results ar ON ar.semester_id = sem.id
      LEFT JOIN subjects s ON s.id = ar.subject_id
      GROUP BY sem.semester_number
      ORDER BY sem.semester_number ASC
      `
    ),
    query<{ code: string; name: string; avg_marks: string }>(
      `
      SELECT s.code, s.name, COALESCE(ROUND(AVG(ar.total_marks), 1), 0)::text AS avg_marks
      FROM subjects s
      LEFT JOIN academic_results ar ON ar.subject_id = s.id
      GROUP BY s.code, s.name
      ORDER BY AVG(ar.total_marks) ASC NULLS LAST
      LIMIT 8
      `
    ),
    query<{ bucket: string; count: string }>(
      `
      SELECT
        CASE
          WHEN overall_attendance >= 90 THEN '90-100%'
          WHEN overall_attendance >= 80 THEN '80-89%'
          WHEN overall_attendance >= 75 THEN '75-79%'
          ELSE '<75%'
        END AS bucket,
        COUNT(*)::text AS count
      FROM student_profiles
      GROUP BY 1
      `
    ),
  ]);

  const s = summaryRes.rows[0];
  return {
    summary: {
      totalStudents: Number(s.total_students),
      totalMentors: Number(s.total_mentors),
      averageCgpa: Number(s.avg_cgpa),
      averageAttendance: Number(s.avg_attendance),
      studentsRequiringAttention: Number(s.attention_count),
      highestPerformingStudent: topRes.rows[0]
        ? {
            id: topRes.rows[0].id,
            name: topRes.rows[0].full_name,
            studentCode: topRes.rows[0].student_code,
            cgpa: Number(topRes.rows[0].overall_cgpa),
            attendance: Number(topRes.rows[0].overall_attendance),
          }
        : null,
    },
    semesterPerformance: semPerfRes.rows.map((r) => ({
      semester: `Sem ${r.semester_number}`,
      avgSgpa: Number(r.avg_sgpa),
      avgMarks: Number(r.avg_marks),
    })),
    subjectPerformance: subjectPerfRes.rows.map((r) => ({
      code: r.code,
      name: r.name,
      avgMarks: Number(r.avg_marks),
    })),
    attendanceDistribution: attDistRes.rows.map((b) => ({
      bucket: b.bucket,
      count: Number(b.count),
    })),
  };
}

export async function getAdminAttendanceStats() {
  const byStudentRes = await query<{
    student_id: number;
    full_name: string;
    student_code: string;
    overall_attendance: string;
  }>(
    `
    SELECT sp.id AS student_id, u.full_name, sp.student_code, sp.overall_attendance
    FROM student_profiles sp
    INNER JOIN users u ON u.id = sp.user_id
    ORDER BY sp.overall_attendance ASC
    `
  );

  return {
    students: byStudentRes.rows.map((r) => ({
      studentId: r.student_id,
      name: r.full_name,
      studentCode: r.student_code,
      attendance: Number(r.overall_attendance),
      status: Number(r.overall_attendance) >= 85 ? "Safe" : Number(r.overall_attendance) >= 75 ? "Borderline" : "At Risk",
    })),
  };
}

export async function getAdminActivityLogs(options: {
  search?: string;
  action?: string;
  limit: number;
  offset: number;
}) {
  const params: unknown[] = [];
  const clauses: string[] = [];

  if (options.search && options.search.trim().length > 0) {
    params.push(`%${options.search.trim()}%`);
    clauses.push(
      `(actor_login_id ILIKE $${params.length} OR resource_type ILIKE $${params.length} OR COALESCE(details, '') ILIKE $${params.length})`
    );
  }
  if (options.action && options.action !== "ALL") {
    params.push(options.action);
    clauses.push(`action = $${params.length}`);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

  const countRes = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM activity_logs ${whereSql}`,
    params
  );

  params.push(options.limit, options.offset);

  const logsRes = await query<{
    id: number;
    actor_login_id: string;
    action: string;
    resource_type: string;
    resource_id: string | null;
    details: string | null;
    status: string;
    created_at: Date;
  }>(
    `
    SELECT id, actor_login_id, action, resource_type, resource_id, details, status, created_at
    FROM activity_logs
    ${whereSql}
    ORDER BY created_at DESC, id DESC
    LIMIT $${params.length - 1} OFFSET $${params.length}
    `,
    params
  );

  return {
    total: Number(countRes.rows[0]?.total ?? 0),
    logs: logsRes.rows,
  };
}

export async function getAdminAnnouncements() {
  const res = await query<{
    id: number;
    title: string;
    content: string;
    audience: string;
    priority: string;
    published_at: Date;
    author_name: string | null;
  }>(
    `
    SELECT a.id, a.title, a.content, a.audience, a.priority, a.published_at, u.full_name AS author_name
    FROM announcements a
    LEFT JOIN users u ON u.id = a.created_by
    ORDER BY a.published_at DESC, a.id DESC
    `
  );

  return res.rows;
}
