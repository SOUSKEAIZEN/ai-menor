import { query, withTransaction } from "../../database/pool";
import { AppError } from "../utils/response";
import { logActivity } from "./activityRepository";
import { createNotification } from "./notificationRepository";
import {
  getStudentAttendance,
  getStudentFeedback,
  getStudentGoals,
  getStudentSemestersAndResults,
  getStudentSubjects,
  getStudentTasks,
  getStudentAchievements,
} from "./studentRepository";

export async function findMentorByUserId(userId: number) {
  const res = await query<{
    id: number;
    user_id: number;
    login_id: string;
    full_name: string;
    email: string | null;
    employee_code: string;
    title: string;
    department: string;
    expertise: string[];
    availability: string;
    office_location: string | null;
    rating: string;
  }>(
    `
    SELECT
      mp.id, mp.user_id, u.login_id, u.full_name, u.email,
      mp.employee_code, mp.title, mp.department, mp.expertise,
      mp.availability, mp.office_location, mp.rating
    FROM mentor_profiles mp
    INNER JOIN users u ON u.id = mp.user_id
    WHERE mp.user_id = $1
    LIMIT 1
    `,
    [userId]
  );
  return res.rows[0] ?? null;
}

export async function ensureMentorAssignedToStudent(mentorId: number, studentId: number) {
  const res = await query<{ student_id: number; user_id: number; full_name: string }>(
    `
    SELECT ms.student_id, sp.user_id, u.full_name
    FROM mentor_students ms
    INNER JOIN student_profiles sp ON sp.id = ms.student_id
    INNER JOIN users u ON u.id = sp.user_id
    WHERE ms.mentor_id = $1 AND ms.student_id = $2 AND ms.status = 'Active'
    LIMIT 1
    `,
    [mentorId, studentId]
  );
  if ((res.rowCount ?? 0) === 0) {
    throw new AppError("Student not found or not assigned to you", 404);
  }
  return res.rows[0];
}

export async function getMentorStudents(
  mentorId: number,
  options: { search?: string; status?: string; limit: number; offset: number }
) {
  const params: unknown[] = [mentorId];
  let searchSql = "";
  let statusSql = "";

  if (options.search && options.search.trim().length > 0) {
    params.push(`%${options.search.trim()}%`);
    searchSql = `AND (u.full_name ILIKE $${params.length} OR sp.student_code ILIKE $${params.length} OR u.login_id ILIKE $${params.length})`;
  }

  if (options.status && options.status !== "All") {
    params.push(options.status);
    statusSql = `AND COALESCE(lr.risk_level, 'On Track') = $${params.length}`;
  }

  const countParams = [...params];
  const listParams = [...params, options.limit, options.offset];

  const [countRes, listRes] = await Promise.all([
    query<{ total: string }>(
      `
      SELECT COUNT(*)::text AS total
      FROM mentor_students ms
      INNER JOIN student_profiles sp ON sp.id = ms.student_id
      INNER JOIN users u ON u.id = sp.user_id
      LEFT JOIN LATERAL (
        SELECT risk_level FROM mentor_reviews mr
        WHERE mr.student_id = sp.id
        ORDER BY mr.review_date DESC, mr.id DESC
        LIMIT 1
      ) lr ON TRUE
      WHERE ms.mentor_id = $1 AND ms.status = 'Active' ${searchSql} ${statusSql}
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
      overall_cgpa: string;
      overall_attendance: string;
      risk_level: string | null;
      ai_brief: string | null;
      pending_tasks: string;
    }>(
      `
      SELECT
        sp.id, u.login_id, sp.student_code, u.full_name, sp.course, sp.branch,
        sp.current_semester, sp.overall_cgpa, sp.overall_attendance,
        lr.risk_level, lr.overall_remarks AS ai_brief,
        COALESCE(tk.pending_count, 0)::text AS pending_tasks
      FROM mentor_students ms
      INNER JOIN student_profiles sp ON sp.id = ms.student_id
      INNER JOIN users u ON u.id = sp.user_id
      LEFT JOIN LATERAL (
        SELECT risk_level, overall_remarks FROM mentor_reviews mr
        WHERE mr.student_id = sp.id
        ORDER BY mr.review_date DESC, mr.id DESC
        LIMIT 1
      ) lr ON TRUE
      LEFT JOIN LATERAL (
        SELECT COUNT(*) AS pending_count FROM tasks t
        WHERE t.student_id = sp.id AND t.status != 'Completed'
      ) tk ON TRUE
      WHERE ms.mentor_id = $1 AND ms.status = 'Active' ${searchSql} ${statusSql}
      ORDER BY
        CASE COALESCE(lr.risk_level, 'On Track')
          WHEN 'At Risk' THEN 1
          WHEN 'Needs Attention' THEN 2
          WHEN 'On Track' THEN 3
          ELSE 4
        END,
        sp.id ASC
      LIMIT $${listParams.length - 1} OFFSET $${listParams.length}
      `,
      listParams
    ),
  ]);

  const students = listRes.rows.map((row) => {
    const cgpa = Number(row.overall_cgpa);
    const attendance = Number(row.overall_attendance);
    const status = row.risk_level ?? "On Track";
    const trend =
      status === "At Risk" ? "down" : status === "Excelling" ? "up" : "stable";

    return {
      id: row.id,
      loginId: row.login_id,
      studentCode: row.student_code,
      name: row.full_name,
      course: row.course,
      branch: row.branch,
      currentSemester: row.current_semester,
      gpa: cgpa.toFixed(2),
      attendance: Math.round(attendance),
      trend,
      status,
      aiBrief: row.ai_brief ?? "Consistent semester trajectory.",
      pendingTasks: Number(row.pending_tasks),
    };
  });

  return {
    total: Number(countRes.rows[0]?.total ?? 0),
    students,
  };
}

export async function getMentorOverview(mentorId: number) {
  const [mentorRes, { students }, interventionsRes, meetingsRes] = await Promise.all([
    query<{
      id: number;
      full_name: string;
      title: string;
      department: string;
      expertise: string[];
      availability: string;
      office_location: string | null;
      email: string | null;
    }>(
      `
      SELECT mp.id, u.full_name, mp.title, mp.department, mp.expertise, mp.availability, mp.office_location, u.email
      FROM mentor_profiles mp
      INNER JOIN users u ON u.id = mp.user_id
      WHERE mp.id = $1
      LIMIT 1
      `,
      [mentorId]
    ),
    getMentorStudents(mentorId, { limit: 50, offset: 0 }),
    query<{
      id: number;
      student_id: number;
      student_name: string;
      intervention_type: string;
      title: string;
      evidence: string | null;
      action_taken: string | null;
      follow_up_task: string | null;
      follow_up_due: string | null;
      outcome_summary: string | null;
      outcome_status: string | null;
      status: string;
      created_at: Date;
    }>(
      `
      SELECT
        i.id, i.student_id, u.full_name AS student_name,
        i.intervention_type, i.title, i.evidence, i.action_taken,
        i.follow_up_task, i.follow_up_due, i.outcome_summary, i.outcome_status,
        i.status, i.created_at
      FROM interventions i
      INNER JOIN student_profiles sp ON sp.id = i.student_id
      INNER JOIN users u ON u.id = sp.user_id
      WHERE i.mentor_id = $1
      ORDER BY i.created_at DESC, i.id DESC
      `,
      [mentorId]
    ),
    query<{
      id: number;
      student_id: number;
      student_name: string;
      meeting_date: string;
      meeting_time: string;
      meeting_type: string;
      location: string;
      purpose: string;
      status: string;
    }>(
      `
      SELECT
        m.id, m.student_id, u.full_name AS student_name,
        m.meeting_date, m.meeting_time, m.meeting_type, m.location, m.purpose, m.status
      FROM meetings m
      INNER JOIN student_profiles sp ON sp.id = m.student_id
      INNER JOIN users u ON u.id = sp.user_id
      WHERE m.mentor_id = $1
      ORDER BY m.id DESC
      `,
      [mentorId]
    ),
  ]);

  return {
    mentor: mentorRes.rows[0]
      ? {
          id: mentorRes.rows[0].id,
          name: mentorRes.rows[0].full_name,
          role: mentorRes.rows[0].title,
          department: mentorRes.rows[0].department,
          expertise: mentorRes.rows[0].expertise,
          availability: mentorRes.rows[0].availability,
          officeLocation: mentorRes.rows[0].office_location,
          email: mentorRes.rows[0].email,
        }
      : null,
    mentees: students,
    interventions: interventionsRes.rows.map((i) => ({
      id: i.id,
      studentId: i.student_id,
      menteeName: i.student_name,
      type: i.intervention_type,
      title: i.title,
      evidence: i.evidence ?? "",
      actionTaken: i.action_taken ?? "",
      followUpTask: i.follow_up_task ?? "",
      followUpDue: i.follow_up_due ?? "",
      outcomeSummary: i.outcome_summary ?? "",
      outcomeStatus: i.outcome_status,
      status: i.status,
      createdAt: i.created_at,
    })),
    meetings: meetingsRes.rows.map((m) => ({
      id: m.id,
      studentId: m.student_id,
      menteeName: m.student_name,
      date: m.meeting_date,
      time: m.meeting_time,
      type: m.meeting_type,
      location: m.location,
      purpose: m.purpose,
      status: m.status,
    })),
  };
}

export async function getMentorStudentProfile(mentorId: number, studentId: number) {
  await ensureMentorAssignedToStudent(mentorId, studentId);

  const profileRes = await query<{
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
  }>(
    `
    SELECT
      sp.id, u.login_id, u.full_name, u.email, sp.student_code, sp.course, sp.branch,
      sp.current_semester, sp.academic_year, sp.enrollment_status,
      sp.overall_cgpa, sp.overall_attendance
    FROM student_profiles sp
    INNER JOIN users u ON u.id = sp.user_id
    WHERE sp.id = $1
    LIMIT 1
    `,
    [studentId]
  );

  const [academic, subjects, attendance, feedback, goals, tasks, achievements] = await Promise.all([
    getStudentSemestersAndResults(studentId),
    getStudentSubjects(studentId),
    getStudentAttendance(studentId),
    getStudentFeedback(studentId),
    getStudentGoals(studentId),
    getStudentTasks(studentId),
    getStudentAchievements(studentId),
  ]);

  return {
    student: {
      ...profileRes.rows[0],
      overall_cgpa: Number(profileRes.rows[0].overall_cgpa),
      overall_attendance: Number(profileRes.rows[0].overall_attendance),
    },
    academic,
    subjects,
    attendance,
    feedback,
    goals,
    tasks,
    achievements,
  };
}

export async function createMentorReview(
  mentorId: number,
  actorUserId: number,
  actorLoginId: string,
  studentId: number,
  input: {
    overallRemarks: string;
    recommendedActions: string;
    reviewStatus: "Published" | "Follow-Up Required" | "Completed";
    riskLevel: "Excelling" | "On Track" | "Needs Attention" | "At Risk";
    strengths: string[];
    improvementAreas: { areaTitle: string; details: string; priority: "High" | "Medium" | "Low" }[];
  }
) {
  const studentInfo = await ensureMentorAssignedToStudent(mentorId, studentId);

  return withTransaction(async (client) => {
    const reviewRes = await client.query<{ id: number }>(
      `
      INSERT INTO mentor_reviews (
        mentor_id, student_id, overall_remarks, recommended_actions, review_date, review_status, risk_level
      )
      VALUES ($1, $2, $3, $4, CURRENT_DATE, $5, $6)
      RETURNING id
      `,
      [
        mentorId,
        studentId,
        input.overallRemarks,
        input.recommendedActions,
        input.reviewStatus,
        input.riskLevel,
      ]
    );
    const reviewId = reviewRes.rows[0].id;

    for (const s of input.strengths) {
      await client.query(
        `
        INSERT INTO student_feedback (mentor_id, student_id, review_id, category, feedback_text)
        VALUES ($1, $2, $3, 'Strength', $4)
        `,
        [mentorId, studentId, reviewId, s]
      );
    }

    for (const area of input.improvementAreas) {
      await client.query(
        `
        INSERT INTO improvement_areas (mentor_id, student_id, review_id, area_title, details, priority, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'Open')
        `,
        [mentorId, studentId, reviewId, area.areaTitle, area.details, area.priority]
      );
    }

    await createNotification(
      {
        userId: studentInfo.user_id,
        title: "New Mentor Performance Review",
        message: "Your mentor has published an updated academic review and action plan.",
        type: "Message",
      },
      client
    );

    await logActivity(
      {
        actorUserId,
        actorLoginId,
        action: "CREATE",
        resourceType: "MentorReview",
        resourceId: reviewId.toString(),
        details: `Created mentor review for ${studentInfo.full_name}`,
      },
      client
    );

    return { id: reviewId, studentId, reviewStatus: input.reviewStatus, riskLevel: input.riskLevel };
  });
}

export async function createMentorIntervention(
  mentorId: number,
  actorUserId: number,
  actorLoginId: string,
  studentId: number,
  input: {
    interventionType: "Academic" | "Attendance" | "Wellbeing" | "General";
    title: string;
    evidence: string;
    actionTaken: string;
    followUpTask: string;
    followUpDue: string;
  }
) {
  const studentInfo = await ensureMentorAssignedToStudent(mentorId, studentId);

  return withTransaction(async (client) => {
    const res = await client.query<{ id: number }>(
      `
      INSERT INTO interventions (
        mentor_id, student_id, intervention_type, title, evidence, action_taken, follow_up_task, follow_up_due, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Active')
      RETURNING id
      `,
      [
        mentorId,
        studentId,
        input.interventionType,
        input.title,
        input.evidence,
        input.actionTaken,
        input.followUpTask,
        input.followUpDue,
      ]
    );

    await createNotification(
      {
        userId: studentInfo.user_id,
        title: "Mentor Support Plan Created",
        message: `${input.title}${input.followUpTask ? `: ${input.followUpTask}` : ""}`,
        type: "Alert",
      },
      client
    );

    await logActivity(
      {
        actorUserId,
        actorLoginId,
        action: "CREATE",
        resourceType: "Intervention",
        resourceId: res.rows[0].id.toString(),
        details: `Created ${input.interventionType} intervention for ${studentInfo.full_name}`,
      },
      client
    );

    return { id: res.rows[0].id, studentId, status: "Active" };
  });
}

export async function updateMentorIntervention(
  mentorId: number,
  interventionId: number,
  input: {
    status: "Pending" | "Active" | "Completed" | "Dismissed";
    actionTaken?: string;
    outcomeSummary?: string;
    outcomeStatus?: "Positive" | "Neutral" | "Negative";
  }
) {
  const res = await query<{ id: number }>(
    `
    UPDATE interventions
    SET
      status = $1,
      action_taken = COALESCE($2, action_taken),
      outcome_summary = COALESCE($3, outcome_summary),
      outcome_status = COALESCE($4, outcome_status),
      updated_at = NOW()
    WHERE id = $5 AND mentor_id = $6
    RETURNING id
    `,
    [
      input.status,
      input.actionTaken ?? null,
      input.outcomeSummary ?? null,
      input.outcomeStatus ?? null,
      interventionId,
      mentorId,
    ]
  );

  if ((res.rowCount ?? 0) === 0) {
    throw new AppError("Intervention not found", 404);
  }
  return { id: interventionId, status: input.status };
}

export async function getMentorMeetings(mentorId: number) {
  const res = await query<{
    id: number;
    student_id: number;
    student_name: string;
    meeting_date: string;
    meeting_time: string;
    meeting_type: string;
    location: string;
    purpose: string;
    requested_by: string;
    status: string;
  }>(
    `
    SELECT
      m.id, m.student_id, u.full_name AS student_name,
      m.meeting_date, m.meeting_time, m.meeting_type, m.location,
      m.purpose, m.requested_by, m.status
    FROM meetings m
    INNER JOIN student_profiles sp ON sp.id = m.student_id
    INNER JOIN users u ON u.id = sp.user_id
    WHERE m.mentor_id = $1
    ORDER BY m.id DESC
    `,
    [mentorId]
  );

  return res.rows.map((m) => ({
    id: m.id,
    studentId: m.student_id,
    menteeName: m.student_name,
    date: m.meeting_date,
    time: m.meeting_time,
    type: m.meeting_type,
    location: m.location,
    purpose: m.purpose,
    requestedBy: m.requested_by,
    status: m.status,
  }));
}

export async function createMentorMeeting(
  mentorId: number,
  actorUserId: number,
  actorLoginId: string,
  input: {
    studentId: number;
    meetingDate: string;
    meetingTime: string;
    meetingType: "Online" | "Campus" | "Physical";
    location: string;
    purpose: string;
  }
) {
  const studentInfo = await ensureMentorAssignedToStudent(mentorId, input.studentId);

  return withTransaction(async (client) => {
    const res = await client.query<{ id: number }>(
      `
      INSERT INTO meetings (
        mentor_id, student_id, meeting_date, meeting_time, meeting_type, location, purpose, requested_by, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'MENTOR', 'Scheduled')
      RETURNING id
      `,
      [
        mentorId,
        input.studentId,
        input.meetingDate,
        input.meetingTime,
        input.meetingType,
        input.location,
        input.purpose,
      ]
    );

    await createNotification(
      {
        userId: studentInfo.user_id,
        title: "1:1 Mentor Meeting Scheduled",
        message: `Scheduled ${input.meetingType} meeting on ${input.meetingDate} at ${input.meetingTime}: ${input.purpose}.`,
        type: "Reminder",
      },
      client
    );

    await logActivity(
      {
        actorUserId,
        actorLoginId,
        action: "CREATE",
        resourceType: "Meeting",
        resourceId: res.rows[0].id.toString(),
        details: `Scheduled meeting with ${studentInfo.full_name}`,
      },
      client
    );

    return { id: res.rows[0].id, status: "Scheduled" };
  });
}

export async function getMentorAnalytics(mentorId: number) {
  const [cohortRes, riskDistRes, semesterPerfRes, interventionsRes] = await Promise.all([
    query<{
      total_students: string;
      avg_cgpa: string;
      avg_attendance: string;
    }>(
      `
      SELECT
        COUNT(sp.id)::text AS total_students,
        COALESCE(ROUND(AVG(sp.overall_cgpa), 2), 0)::text AS avg_cgpa,
        COALESCE(ROUND(AVG(sp.overall_attendance), 1), 0)::text AS avg_attendance
      FROM mentor_students ms
      INNER JOIN student_profiles sp ON sp.id = ms.student_id
      WHERE ms.mentor_id = $1 AND ms.status = 'Active'
      `,
      [mentorId]
    ),
    query<{ risk_level: string; count: string }>(
      `
      SELECT COALESCE(lr.risk_level, 'On Track') AS risk_level, COUNT(*)::text AS count
      FROM mentor_students ms
      INNER JOIN student_profiles sp ON sp.id = ms.student_id
      LEFT JOIN LATERAL (
        SELECT risk_level FROM mentor_reviews mr
        WHERE mr.student_id = sp.id
        ORDER BY mr.review_date DESC, mr.id DESC
        LIMIT 1
      ) lr ON TRUE
      WHERE ms.mentor_id = $1 AND ms.status = 'Active'
      GROUP BY COALESCE(lr.risk_level, 'On Track')
      `,
      [mentorId]
    ),
    query<{ semester_number: number; avg_sgpa: string; avg_marks: string }>(
      `
      SELECT
        sem.semester_number,
        COALESCE(ROUND(SUM(ar.grade_points * s.credits) / NULLIF(SUM(s.credits), 0), 2), 0)::text AS avg_sgpa,
        COALESCE(ROUND(AVG(ar.total_marks), 1), 0)::text AS avg_marks
      FROM mentor_students ms
      INNER JOIN academic_results ar ON ar.student_id = ms.student_id
      INNER JOIN academic_semesters sem ON sem.id = ar.semester_id
      INNER JOIN subjects s ON s.id = ar.subject_id
      WHERE ms.mentor_id = $1 AND ms.status = 'Active'
      GROUP BY sem.semester_number
      ORDER BY sem.semester_number ASC
      `,
      [mentorId]
    ),
    query<{
      status: string;
      count: string;
    }>(
      `
      SELECT status, COUNT(*)::text AS count
      FROM interventions
      WHERE mentor_id = $1
      GROUP BY status
      `,
      [mentorId]
    ),
  ]);

  return {
    summary: {
      totalStudents: Number(cohortRes.rows[0]?.total_students ?? 0),
      averageCgpa: Number(cohortRes.rows[0]?.avg_cgpa ?? 0),
      averageAttendance: Number(cohortRes.rows[0]?.avg_attendance ?? 0),
    },
    riskDistribution: riskDistRes.rows.map((r) => ({
      name: r.risk_level,
      count: Number(r.count),
    })),
    semesterTrends: semesterPerfRes.rows.map((s) => ({
      semester: `Sem ${s.semester_number}`,
      avgSgpa: Number(s.avg_sgpa),
      avgMarks: Number(s.avg_marks),
    })),
    interventionStats: interventionsRes.rows.map((i) => ({
      status: i.status,
      count: Number(i.count),
    })),
  };
}
